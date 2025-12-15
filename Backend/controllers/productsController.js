import Products from "../models/Products.js";
import sendResponse from "../utils/sendResponse.js";

export const getAllProducts = async (req, res) => {
    try {
        const { search } = req.query;

        const categories = await Products.find({ isActive: true }).lean();
        
        const productMap = new Map();

        categories.forEach((category) => {
            category.subcategories?.forEach((sub) => {
                if (!productMap.has(sub.id)) {
                    productMap.set(sub.id, {
                        ...sub,
                        categories: [],
                    });
                }

                productMap.get(sub.id).categories.push({
                    id: category.id,
                    name: category.name,
                });
            });
        });

        const allProducts = Array.from(productMap.values());


        if (!search) {
            return sendResponse(
                res,
                200,
                "Products fetched successfully",
                allProducts
            );
        }
        const regex = new RegExp(search, "i");

        const rankedProducts = allProducts
            .map((product, index) => {
                let score = 0;

                if (regex.test(product.name)) score += 5;
                if (regex.test(product.description)) score += 3;
                if (regex.test(product.id)) score += 4;

                if (regex.test(product.parentCategoryName)) score += 2;

                return {
                    ...product,
                    _score: score,
                    _index: index,
                };
            })

            .sort((a, b) =>
                b._score === a._score ? a._index - b._index : b._score - a._score
            )

            .map(({ _score, _index, ...rest }) => rest);

        return sendResponse(
            res,
            200,
            "Products fetched successfully",
            rankedProducts
        );
    } catch (error) {
        console.error("Error fetching products:", error);
        return sendResponse(res, 500, "Error fetching products", null, error.message);
    }
};
