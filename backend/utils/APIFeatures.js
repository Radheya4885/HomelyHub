class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString || {};
  }

  filter() {
    const queryObj = {};

    if (this.queryString.propertyType) {
      queryObj.propertyType = this.queryString.propertyType;
    }

    if (this.queryString.roomType) {
      queryObj.roomType = this.queryString.roomType;
    }

    if (this.queryString.minPrice || this.queryString.maxPrice) {
      queryObj.price = {};
      if (this.queryString.minPrice) {
        queryObj.price.$gte = Number(this.queryString.minPrice);
      }
      if (this.queryString.maxPrice) {
        queryObj.price.$lte = Number(this.queryString.maxPrice);
      }
    }

    if (this.queryString.amenities) {
      const amenities = Array.isArray(this.queryString.amenities)
        ? this.queryString.amenities
        : String(this.queryString.amenities)
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean);
      if (amenities.length > 0) {
        queryObj["amenities.name"] = { $all: amenities };
      }
    }

    this.query = this.query.find(queryObj);
    return this;
  }

  search() {
    const searchQuery = {};

    if (this.queryString.city) {
      const city = String(this.queryString.city).trim();
      if (city) {
        searchQuery.$or = [
          { "address.city": { $regex: city, $options: "i" } },
          { "address.state": { $regex: city, $options: "i" } },
          { "address.area": { $regex: city, $options: "i" } },
          { propertyName: { $regex: city, $options: "i" } },
        ];
      }
    }

    if (this.queryString.guests) {
      searchQuery.maximumGuest = { $gte: Number(this.queryString.guests) };
    }

    if (Object.keys(searchQuery).length > 0) {
      this.query = this.query.find(searchQuery);
    }

    return this;
  }

  paginate() {
    const page = Number(this.queryString.page) || 1;
    const limit = Number(this.queryString.limit) || 30;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

export { APIFeatures };
