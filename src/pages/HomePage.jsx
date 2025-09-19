import cakeData from "@/utils/cakeData";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const router = useNavigate();

  return (
    <div className="min-h-screen bg-pink-50">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-bold text-pink-800 mb-4">
            Sweet Bliss Cakes
          </h1>
          <p className="text-xl text-pink-600 max-w-3xl mx-auto">
            Handcrafted cakes made with love, delivered to your doorstep for
            every sweet occasion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {cakeData.cakeTypes.map((cake) => (
            <div
              key={cake.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="relative">
                <img
                  src={cake.image.trim()}
                  alt={cake.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 right-4 bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  From LKR.{cake.basePrice}
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {cake.name}
                </h3>
                <p className="text-gray-600 mb-4 text-sm">{cake.description}</p>
                <button
                  onClick={() => router(`/create-order?cakeId=${cake.id}`)}
                  className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
                >
                  Buy Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
