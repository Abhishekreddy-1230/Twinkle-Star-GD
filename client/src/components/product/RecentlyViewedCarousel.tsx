import { useRecentProducts } from "@/lib/RecentProductsContext";
import { useShop } from "@/lib/ShopContext";
import { ProductCard } from "@/components/product/ProductCard";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from "@/components/ui/carousel";

export function RecentlyViewedCarousel({ currentProductId }: { currentProductId?: string }) {
  const { recentlyViewed } = useRecentProducts();
  const { products } = useShop();

  const viewedProducts = recentlyViewed
    .filter(id => id !== currentProductId)
    .map(id => products.find(p => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  if (viewedProducts.length === 0) return null;

  return (
    <div className="mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <h2 className="text-2xl font-serif font-bold mb-8 text-foreground flex items-center gap-3">
        Recently Viewed
        <div className="h-px flex-1 bg-border/50" />
      </h2>
      <Carousel
        opts={{
          align: "start",
          loop: false,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {viewedProducts.map((product) => (
            <CarouselItem key={product.id} className="pl-4 md:basis-1/2 lg:basis-1/4">
              <ProductCard product={product} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="flex justify-end gap-2 mt-4">
          <CarouselPrevious className="static translate-y-0 h-10 w-10 border-gold/20 hover:border-gold hover:text-gold smooth-transition" />
          <CarouselNext className="static translate-y-0 h-10 w-10 border-gold/20 hover:border-gold hover:text-gold smooth-transition" />
        </div>
      </Carousel>
    </div>
  );
}
