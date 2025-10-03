
import HeaderBottom from "@/components/header/HeaderBottom";
import Header from "@/components/header/Header"
import Footer from "@/components/Footer";
import Banner from "@/components/Banner";
import Products from "@/components/Products";
import {ProductProps} from "../../type"

interface Props{
  productData: ProductProps[];
}

export default function Home({productData}: Props) {
  console.log(productData);
  return (
    <main>
      
      <div className="max-w-screen-2xl mx-auto">
        <Banner/>
        <div className="relative md:-mt020 lgl:-mt-32 xl:-mt-60 z-20 mb-10">
        <Products productData={productData}/>
        </div>
      </div>
      
    </main>
  );
}


export const getServerSideProps = async() =>{
  const fetchWithRetry = async (url: string, retries = 3, delay = 1000) => {
    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }
        return await res.json();
      } catch (error) {
        if (i === retries - 1) throw error;
        console.log(`Retry ${i + 1} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      }
    }
  };

  try {
    const productData = await fetchWithRetry("https://fakestoreapi.com/products");
    return { props: { productData } };
  } catch (error) {
    console.error('Error fetching products after retries:', error);
    return { props: { productData: [] } };
  }
}
