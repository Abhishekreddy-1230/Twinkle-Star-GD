import { Layout } from "@/components/layout/Layout";
import { useShop } from "@/lib/ShopContext";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue, 
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter, Search, X, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function Products() {
  const { products } = useShop();
  const [location] = useLocation();
  const [priceRange, setPriceRange] = useState([0, 1000000]);
  const [weightRange, setWeightRange] = useState([0, 100]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedShapes, setSelectedShapes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const filterOptions = {
    category: ["Gold", "Silver", "Diamond", "Jewellery"],
    occasion: ["Wedding", "Festival", "Gift", "Daily Wear", "Traditional"],
    shape: ["Coin", "Cast Bar", "Rectangular Ingot", "Pendants"]
  };

  const toggleFilter = (type: 'category' | 'occasion' | 'shape', value: string) => {
    const setters = {
      category: setSelectedCategories,
      occasion: setSelectedOccasions,
      shape: setSelectedShapes
    };
    setters[type](prev => 
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  const filteredProducts = useMemo(() => {
    let filtered = products.filter(p => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      
      const pWeight = parseFloat(p.weight || "0");
      if (pWeight < weightRange[0] || pWeight > weightRange[1]) return false;

      if (selectedOccasions.length > 0) {
        const productTags = p.tags || [];
        const matchesOccasion = selectedOccasions.some(occ => 
          productTags.some(tag => tag.toLowerCase().includes(occ.toLowerCase()))
        );
        if (!matchesOccasion) return false;
      }

      if (selectedShapes.length > 0) {
        const shapeSpec = p.specifications?.Shape || "";
        const matchesShape = selectedShapes.some(shape => 
          shapeSpec.toLowerCase().includes(shape.toLowerCase()) ||
          p.name.toLowerCase().includes(shape.toLowerCase())
        );
        if (!matchesShape) return false;
      }
      
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(query) || 
               p.category.toLowerCase().includes(query) ||
               p.description?.toLowerCase().includes(query);
      }
      return true;
    });

    switch (sortBy) {
      case 'price-low': filtered.sort((a, b) => a.price - b.price); break;
      case 'price-high': filtered.sort((a, b) => b.price - a.price); break;
      case 'newest': filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()); break;
      default: filtered.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }
    return filtered;
  }, [products, selectedCategories, selectedOccasions, selectedShapes, priceRange, weightRange, searchQuery, sortBy]);

  const clearAllFilters = () => {
    setPriceRange([0, 1000000]);
    setWeightRange([0, 100]);
    setSelectedCategories([]);
    setSelectedOccasions([]);
    setSelectedShapes([]);
    setSearchQuery("");
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedOccasions.length > 0 || 
    selectedShapes.length > 0 || priceRange[0] > 0 || priceRange[1] < 1000000 || 
    weightRange[0] > 0 || weightRange[1] < 100 || searchQuery.trim();

  const FilterPanel = () => (
    <div className="bg-card rounded-3xl shadow-lg border border-border/50 overflow-hidden flex flex-col h-full lg:h-auto">
      <div className="p-6 flex items-center justify-between border-b border-border/50">
        <h3 className="text-lg font-serif font-bold text-foreground">Filter By</h3>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearAllFilters}
          className="text-muted-foreground hover:text-gold text-xs h-auto p-0 font-medium"
        >
          Clear
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
        <Accordion type="single" collapsible className="w-full space-y-2">
          <AccordionItem value="category" className="border-none">
            <AccordionTrigger className="hover:no-underline py-3 px-2 rounded-lg hover:bg-gold/5 transition-colors">
              <span className="text-xs font-bold tracking-widest uppercase text-foreground/80">Category</span>
            </AccordionTrigger>
            <AccordionContent className="pt-2 px-2">
              <div className="space-y-3">
                {filterOptions.category.map(cat => (
                  <div key={cat} className="flex items-center space-x-3 group">
                    <Checkbox 
                      id={`cat-${cat}`} 
                      checked={selectedCategories.includes(cat)}
                      onCheckedChange={() => toggleFilter('category', cat)}
                      className="border-border/50 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                    />
                    <Label htmlFor={`cat-${cat}`} className="text-sm font-medium cursor-pointer group-hover:text-gold transition-colors">{cat}</Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="occasion" className="border-none">
            <AccordionTrigger className="hover:no-underline py-3 px-2 rounded-lg hover:bg-gold/5 transition-colors">
              <span className="text-xs font-bold tracking-widest uppercase text-foreground/80">Occasion</span>
            </AccordionTrigger>
            <AccordionContent className="pt-2 px-2">
              <div className="space-y-3">
                {filterOptions.occasion.map(occ => (
                  <div key={occ} className="flex items-center space-x-3 group">
                    <Checkbox 
                      id={`occ-${occ}`} 
                      checked={selectedOccasions.includes(occ)}
                      onCheckedChange={() => toggleFilter('occasion', occ)}
                      className="border-border/50 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                    />
                    <Label htmlFor={`occ-${occ}`} className="text-sm font-medium cursor-pointer group-hover:text-gold transition-colors">{occ}</Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="shape" className="border-none">
            <AccordionTrigger className="hover:no-underline py-3 px-2 rounded-lg hover:bg-gold/5 transition-colors">
              <span className="text-xs font-bold tracking-widest uppercase text-foreground/80">Shape</span>
            </AccordionTrigger>
            <AccordionContent className="pt-2 px-2">
              <div className="space-y-3">
                {filterOptions.shape.map(shape => (
                  <div key={shape} className="flex items-center space-x-3 group">
                    <Checkbox 
                      id={`shape-${shape}`} 
                      checked={selectedShapes.includes(shape)}
                      onCheckedChange={() => toggleFilter('shape', shape)}
                      className="border-border/50 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                    />
                    <Label htmlFor={`shape-${shape}`} className="text-sm font-medium cursor-pointer group-hover:text-gold transition-colors">{shape}</Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="pt-4 border-t border-border/50">
          <h4 className="text-xs font-bold tracking-widest uppercase text-foreground/80 mb-6">Price</h4>
          <Slider 
            value={priceRange}
            onValueChange={setPriceRange}
            max={1000000}
            step={5000}
            className="mb-8"
          />
          <div className="flex justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-tighter">
            <span>₹0</span>
            <span>₹2L</span>
            <span>₹4L</span>
            <span>₹6L</span>
            <span>₹8L</span>
            <span>₹10L</span>
          </div>
          <div className="mt-2 text-center text-sm font-serif font-bold text-gold">
            ₹{priceRange[0].toLocaleString()} — ₹{priceRange[1].toLocaleString()}
          </div>
        </div>

        <div className="pt-4 border-t border-border/50">
          <h4 className="text-xs font-bold tracking-widest uppercase text-foreground/80 mb-6">Weight</h4>
          <Slider 
            value={weightRange}
            onValueChange={setWeightRange}
            max={100}
            step={1}
            className="mb-8"
          />
          <div className="flex justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-tighter">
            <span>0 gm</span>
            <span>20 gm</span>
            <span>40 gm</span>
            <span>60 gm</span>
            <span>80 gm</span>
            <span>100 gm</span>
          </div>
          <div className="mt-2 text-center text-sm font-serif font-bold text-gold">
            {weightRange[0]} gm — {weightRange[1]} gm
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="bg-card border-b border-white/5 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-display font-bold text-center mb-4 text-gradient-gold uppercase tracking-wider">Our Collection</h1>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8 font-serif italic">
            Explore our meticulously curated selection of fine jewelry, crafted to perfection for every occasion.
          </p>
          
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/60" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 bg-background/50 border-gold/20 focus:border-gold rounded-full h-12 text-sm tracking-wide"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 hover:text-gold"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <aside className="hidden lg:block w-72 shrink-0 sticky top-24">
            <FilterPanel />
          </aside>

          <div className="lg:hidden mb-6 flex justify-between items-center w-full">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex gap-2 rounded-xl border-gold/30 hover:border-gold hover:text-gold h-10 px-6">
                  <Filter className="h-4 w-4" /> 
                  <span className="font-bold text-xs uppercase tracking-widest">Filters</span>
                  {hasActiveFilters && (
                    <span className="ml-1 bg-gold text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      !
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[90vh] p-0 rounded-t-[32px] border-t-gold/20 bg-background overflow-hidden">
                <SheetHeader className="p-6 border-b border-border/50">
                  <SheetTitle className="text-center font-serif">Refine Selection</SheetTitle>
                </SheetHeader>
                <FilterPanel />
              </SheetContent>
            </Sheet>
            
            <span className="text-sm font-serif italic text-muted-foreground">{filteredProducts.length} masterpieces</span>
          </div>

          <div className="flex-1 w-full">
            <div className="flex justify-between items-center mb-8 bg-card/50 p-4 rounded-2xl border border-border/30 backdrop-blur-sm">
              <span className="hidden lg:block text-sm font-serif italic text-muted-foreground">
                Showing {filteredProducts.length} exquisite pieces
              </span>
              
              <div className="flex items-center gap-3 ml-auto">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground hidden sm:inline">Sort by</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[200px] rounded-xl border-gold/20 h-10 bg-background/50 text-xs font-medium focus:ring-gold/20" data-testid="select-sort">
                    <SelectValue placeholder="Featured" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gold/20 bg-card">
                    <SelectItem value="featured" className="text-xs hover:text-gold transition-colors">Featured</SelectItem>
                    <SelectItem value="price-low" className="text-xs hover:text-gold transition-colors">Price: Low to High</SelectItem>
                    <SelectItem value="price-high" className="text-xs hover:text-gold transition-colors">Price: High to Low</SelectItem>
                    <SelectItem value="newest" className="text-xs hover:text-gold transition-colors">Newest Arrivals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => (
                <div key={product.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both" style={{ animationDelay: `${Math.min(filteredProducts.indexOf(product) * 50, 500)}ms` }}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-24 bg-card/30 rounded-[32px] border border-dashed border-gold/20 backdrop-blur-sm">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/5 mb-6">
                  <Search className="h-6 w-6 text-gold/40" />
                </div>
                <h3 className="text-xl font-serif font-bold mb-2">No matches found</h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto mb-8">
                  Try adjusting your filters or search query to find what you're looking for.
                </p>
                <Button 
                  variant="outline" 
                  className="rounded-full border-gold text-gold hover:bg-gold hover:text-black transition-all px-8"
                  onClick={clearAllFilters}
                >
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
