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
      const minP = Number(this.queryString.minPrice);
      const maxP = Number(this.queryString.maxPrice);
      const priceFilter = {};
      if (this.queryString.minPrice !== undefined && this.queryString.minPrice !== "" && Number.isFinite(minP) && minP >= 0) {
        priceFilter.$gte = minP;
      }
      if (this.queryString.maxPrice !== undefined && this.queryString.maxPrice !== "" && Number.isFinite(maxP) && maxP >= 0) {
        priceFilter.$lte = maxP;
      }
      if (Object.keys(priceFilter).length > 0) {
        queryObj.price = priceFilter;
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
      const rawCity = String(this.queryString.city).trim();
      if (rawCity) {
        const safeCity = rawCity.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        searchQuery.$or = [
          { "address.city": { $regex: safeCity, $options: "i" } },
          { "address.state": { $regex: safeCity, $options: "i" } },
          { "address.area": { $regex: safeCity, $options: "i" } },
          { propertyName: { $regex: safeCity, $options: "i" } },
        ];
      }
    }

    if (this.queryString.guests) {
      const g = Number(this.queryString.guests);
      if (Number.isFinite(g) && g > 0) {
        searchQuery.maximumGuest = { $gte: g };
      }
    }

    if (Object.keys(searchQuery).length > 0) {
      this.query = this.query.find(searchQuery);
    }

    return this;
  }

  paginate() {
    const page = Math.max(1, Number(this.queryString.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(this.queryString.limit) || 30));
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    return this;
  }
}

export { APIFeatures };
