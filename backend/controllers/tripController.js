export const writeDescription = async (req, res) => {
  try {
    const {
      name,
      propertyName,
      propertyType,
      roomType,
      address,
      amenities = [],
      maximumGuest,
      extraInfo,
    } = req.body || {};

    const title = name || propertyName || "this welcoming stay";
    const city = address?.city || "a convenient neighborhood";
    const area = address?.area ? `${address.area}, ` : "";
    const state = address?.state ? `, ${address.state}` : "";
    const amenityList = (Array.isArray(amenities) ? amenities : [])
      .map((a) => (typeof a === "string" ? a : a?.name))
      .filter(Boolean);

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const prompt = `Write a warm, concise 2-3 sentence vacation rental description for "${title}" in ${area}${city}${state}. Type: ${propertyType || "House"}, ${roomType || "Entire Home"}, max guests: ${maximumGuest || 2}. Amenities: ${amenityList.join(", ") || "essentials"}. ${extraInfo || ""}`;
      try {
        const aiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        );
        if (aiRes.ok) {
          const payload = await aiRes.json();
          const generated =
            payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (generated) {
            return res.status(200).json({
              status: "success",
              description: generated,
            });
          }
        }
      } catch (err) {
        console.warn("Gemini call failed, using template description:", err.message);
      }
    }

    const typeText = `${(roomType || "entire home").toLowerCase()} ${(propertyType || "stay").toLowerCase()}`;
    const perksText =
      amenityList.length > 0
        ? ` Thoughtfully equipped with ${amenityList.slice(0, 5).join(", ")}, it ensures a comfortable and effortless stay.`
        : " Thoughtfully equipped with everyday essentials, it ensures a relaxing stay.";
    const guestText = maximumGuest
      ? ` Ideal for up to ${maximumGuest} guest${Number(maximumGuest) > 1 ? "s" : ""}.`
      : "";
    const extraText = extraInfo ? ` ${extraInfo.trim()}` : "";

    const description = `Welcome to ${title}, a charming ${typeText} located in ${area}${city}${state}.${perksText}${guestText}${extraText}`;

    res.status(200).json({
      status: "success",
      description,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not generate description.",
    });
  }
};
