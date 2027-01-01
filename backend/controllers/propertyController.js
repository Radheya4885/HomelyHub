// get all properties
// get property based on id


import { Property } from "../Models/propertyModel.js";
import { Review } from "../Models/reviewModel.js";
import { APIFeatures } from "../utils/APIFeatures.js";
import imagekit from "../utils/ImagekitIO.js";
import {
  getCachedEntry,
  invalidateResponseCache,
  sendCachedJson,
  setCachedEntry,
} from "../utils/responseCache.js";


// get all properties

const getProperties = async(req,res)=>{
    try{
      const cacheKey = `listings:${req.originalUrl}`;
      const cached = getCachedEntry(cacheKey);
      if (cached) {
        return sendCachedJson(
          req,
          res,
          cached,
          "public, max-age=15, stale-while-revalidate=60"
        );
      }

      const countFeatures = new APIFeatures(Property.find(), req.query)
        .filter()
        .search();
      const filtered = await countFeatures.query;
      const totalCount = filtered.length;

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.max(1, Number(req.query.limit) || 30);
      const totalPages = Math.max(1, Math.ceil(totalCount / limit));

      const features = new APIFeatures(Property.find(), { ...req.query, page, limit })
      .filter()
      .search()
      .paginate();

      const [docs, ratingMap] = await Promise.all([
        features.query,
        Review.getSummaryMap(),
      ]);

      const data = docs.map((item) => {
        const plain = typeof item.toObject === "function" ? item.toObject() : { ...item };
        const summary = ratingMap[String(plain._id)] || { averageRating: 0, reviewCount: 0 };
        return { ...plain, ...summary };
      });

      const payload = {
        status:"success",
        no_of_responses: data.length,
        totalCount,
        page,
        limit,
        totalPages,
        data
      };

      const entry = setCachedEntry(cacheKey, payload);
      return sendCachedJson(
        req,
        res,
        entry,
        "public, max-age=15, stale-while-revalidate=60"
      );
    }catch(error){
        console.error("Error searching properties: ", error)
            res.status(500).json({error:"Internal server Error"})
    }
}

//get property by id
// http://localhost:8080/api/v1/rent/listing/:id
//http://localhost:8080/api/v1/rent/listing/666476848
// req.params.id

const getProperty = async(req,res)=>{
    try{
       const cacheKey = `detail:${req.params.id}`;
       const cached = getCachedEntry(cacheKey);
       if (cached) {
         return sendCachedJson(
           req,
           res,
           cached,
           "public, max-age=15, stale-while-revalidate=60"
         );
       }

       const property = await Property.findById(req.params.id);
       if (!property) {
         return res.status(404).json({
           status: "fail",
           message: "Property not found.",
         });
       }
       const payload = {
        status:"success",
        data: property,
       };

       const entry = setCachedEntry(cacheKey, payload);
       return sendCachedJson(
         req,
         res,
         entry,
         "public, max-age=15, stale-while-revalidate=60"
       );

    }catch(error){
      res.status(404).json({
        status:"fail",
        message:error.message
      })
    }
}

// CREATE A PROPERTY - an owner adds his house

// take the details, upload every photo to ImageKit,
// keep only the links, then save the house with the owner's
// id attached.
// This route has protect on it, so req.user already exists.
const createProperty = async (req, res) => {
  try {
    // Take the fields out of the body one by one. This is the
    // same idea as filterObj - we decide what we accept.
    const {
      propertyName,
      description,
      propertyType,
      roomType,
      extraInfo,
      address,
      amenities,
      checkInTime,
      checkOutTime,
      maximumGuest,
      price,
      images = [],
    } = req.body;

    if (!String(propertyName || "").trim()) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a property title.",
      });
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a valid nightly price greater than ₹0.",
      });
    }
    const numericGuests = Number(maximumGuest);
    if (maximumGuest !== undefined && (!Number.isFinite(numericGuests) || numericGuests < 1)) {
      return res.status(400).json({
        status: "fail",
        message: "Maximum guests must be at least 1.",
      });
    }

    // an empty list, we will fill it as each photo goes up
    const uploadedImages = [];

    // Go through the photos one at a time. Each one is sent to
    // ImageKit, which stores the file and hands back a url and
    // an id. The photo itself never enters our database.
    // await inside the loop = wait for this photo, then next.
    for (const image of Array.isArray(images) ? images : []) {
      if (!image?.url) continue;
      const result = await imagekit.upload({
        file: image.url,
        fileName: `property_${Date.now()}.jpg`,
        folder: "property_images",
      });

      uploadedImages.push({ url: result.url, public_id: result.fileId });
    }
    // Now save the house. Notice images: uploadedImages - the
    // LINKS, not the photos.
    const property = await Property.create({
      propertyName,
      description,
      propertyType,
      roomType,
      extraInfo,
      address,
      amenities,
      checkInTime,
      checkOutTime,
      maximumGuest: Number.isFinite(numericGuests) && numericGuests >= 1 ? numericGuests : 1,
      price: numericPrice,
      images: uploadedImages,
      // The owner comes from the token, NOT from req.body.
      // If we trusted the body, anyone could add a house under
      // someone else's name.
      userId: req.user._id || req.user.id,
    });

    invalidateResponseCache("listings:");
    invalidateResponseCache("host:");
    res.status(200).json({ status: "success", data: { data: property } });
  } catch (error) {
    console.error("Error creating property", error);
    res.status(400).json({ status: "fail", message: error.message });
  }
};

// GET MY PROPERTIES - the owner's own dashboard
// find every house whose userId is me.
const getUsersProperties = async (req, res) => {
  try {
    // again from the token, so a user can only ever see his own
    const userId = req.user._id;
    // find (not findById) because he may own many houses.
    // { userId } is short for { userId: userId }.
    const property = await Property.find({ userId });
    res.status(200).json({
      status: "success",
      data: property,
    });
  } catch (error) {
    res.status(404).json({ status: "fail", message: error.message });
  }
};


const updateProperty = async (req, res) => {
  try {
    const existing = await Property.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ status: "fail", message: "Property not found" });
    }
    const ownerId = String(existing.userId || "");
    const requesterId = String(req.user._id || req.user.id);
    if (!ownerId || ownerId !== requesterId) {
      return res.status(403).json({
        status: "fail",
        message: "You can only edit your own listings",
      });
    }

    const {
      propertyName,
      description,
      propertyType,
      roomType,
      extraInfo,
      address,
      amenities,
      checkInTime,
      checkOutTime,
      maximumGuest,
      price,
      images,
    } = req.body;

    const updates = {};
    if (propertyName !== undefined) {
      if (!String(propertyName).trim()) {
        return res.status(400).json({ status: "fail", message: "Property title cannot be empty." });
      }
      updates.propertyName = String(propertyName).trim();
    }
    if (description !== undefined) updates.description = description;
    if (propertyType !== undefined) updates.propertyType = propertyType;
    if (roomType !== undefined) updates.roomType = roomType;
    if (extraInfo !== undefined) updates.extraInfo = extraInfo;
    if (address !== undefined) updates.address = address;
    if (amenities !== undefined) updates.amenities = amenities;
    if (checkInTime !== undefined) updates.checkInTime = checkInTime;
    if (checkOutTime !== undefined) updates.checkOutTime = checkOutTime;
    if (maximumGuest !== undefined) {
      const g = Number(maximumGuest);
      if (!Number.isFinite(g) || g < 1) {
        return res.status(400).json({ status: "fail", message: "Maximum guests must be at least 1." });
      }
      updates.maximumGuest = g;
    }
    if (price !== undefined) {
      const p = Number(price);
      if (!Number.isFinite(p) || p <= 0) {
        return res.status(400).json({ status: "fail", message: "Price must be greater than ₹0." });
      }
      updates.price = p;
    }

    if (Array.isArray(images)) {
      const uploadedImages = [];
      for (const image of images) {
        if (image.public_id && !String(image.url || "").startsWith("data:")) {
          uploadedImages.push({ url: image.url, public_id: image.public_id });
        } else if (image.url) {
          const result = await imagekit.upload({
            file: image.url,
            fileName: `property_${Date.now()}.jpg`,
            folder: "property_images",
          });
          uploadedImages.push({ url: result.url, public_id: result.fileId });
        }
      }
      updates.images = uploadedImages;
    }

    const updated = await Property.updateById(req.params.id, updates);
    invalidateResponseCache("listings:");
    invalidateResponseCache(`detail:${req.params.id}`);
    invalidateResponseCache("host:");
    res.status(200).json({ status: "success", data: updated });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const existing = await Property.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ status: "fail", message: "Property not found" });
    }
    const ownerId = String(existing.userId || "");
    const requesterId = String(req.user._id || req.user.id);
    if (!ownerId || ownerId !== requesterId) {
      return res.status(403).json({
        status: "fail",
        message: "You can only delete your own listings",
      });
    }

    await Property.deleteById(req.params.id);
    invalidateResponseCache("listings:");
    invalidateResponseCache(`detail:${req.params.id}`);
    invalidateResponseCache("host:");
    res.status(200).json({ status: "success", message: "Property deleted" });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

export{
    getProperties,
    getProperty,
    createProperty,
    getUsersProperties,
    updateProperty,
    deleteProperty
}