import { useContext, useEffect, useState, useMemo } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";
import { assets } from "../assets/assets";

const RelatedProduct = ({ category }) => {
  const { products } = useContext(ShopContext);
  const [related, setRelated] = useState([]);

  const filteredProducts = useMemo(() => {
    if (products && products.length > 0) {
      return products
        .filter((item) => category === item.category)
        .slice(0, 5);
    }
    return [];
  }, [products, category]);

  useEffect(() => {
    setRelated(filteredProducts);
  }, [filteredProducts]);

  // Columns by product count. Same ladder as BestSeller and LatestCollection so a product card
  // is the same size everywhere: 2 on phones, 3 on tablets, 4 from lg.
  const getGridColumns = () => {
    const count = related.length;
    if (count === 1) return "grid-cols-1 max-w-md mx-auto";
    if (count === 2) return "grid-cols-2 max-w-2xl mx-auto";
    if (count === 3) return "grid-cols-2 sm:grid-cols-3 max-w-4xl mx-auto";
    if (count === 4) return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto";
    return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
  };

  return (
    <div className="my-14 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="pb-3 mb-6">
        <Title text1={"YOU MAY"} text2={"ALSO LIKE"} />
      </div>

      {related.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          No related products available.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-5">
          {related.map((item) => (
            <ProductItem
              key={item._id}
              id={item._id}
              slug={item.slug}
              image={item.image && item.image.length > 0 ? item.image[0] : assets.fallback_image}
              name={item.name}
              price={item.price}
              discount={item.discountprice}
              rating={item.rating || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RelatedProduct;