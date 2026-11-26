"use client";

import Loading from "@/components/layout/Loading";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SearchResults from "./SearchResults";
import Shop from "@/app/components/products/Shop";
import CategoryProducts from "@/app/components/products/CategoryProducts";
import SubcategoryProducts from "@/app/components/products/SubcategoryProducts";
import BrandProducts from "@/app/components/products/BrandProducts";

function ProductsContent() {
  const params = useSearchParams();

  const category = params.get("category");
  const subcategory = params.get("subcategory");
  const brand = params.get("brand");
  const keyword = params.get("keyword");

  if (subcategory) {
    return (
      <SubcategoryProducts
        key={subcategory}
        id={subcategory}
      />
    );
  }

  if (category && !keyword && !brand) {
    return (
      <CategoryProducts
        key={category}
        id={category}
      />
    );
  }

  if (brand && !keyword && !category) {
    return (
      <BrandProducts
        key={brand}
        id={brand}
      />
    );
  }

  if (params.has("keyword") || brand || category) {
    return <SearchResults />;
  }

  return <Shop />;
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#f8fafb]">
          <Loading />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}