import { Package } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SanityImage } from "@/components/ui/SanityImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { hasImage } from "@/lib/sanity/image";
import type { Category } from "@/lib/types";

/** Category tiles (the category photo, or a simple icon when there's none). Hidden when there are no categories. */
export function ShopByCategory({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <Container
      as="section"
      aria-labelledby="shop-by-category"
      className="py-10 sm:py-14 lg:py-16"
    >
      <SectionHeading
        id="shop-by-category"
        title="Shop by category"
        href="/shop/"
        linkLabel="All products"
      />
      {/* 4 columns on desktop only when there are 4+ tiles, so 3 categories don't leave a gap.
          On phones an odd last tile spans both columns instead of sitting alone. */}
      <ul
        className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-6 ${categories.length >= 4 ? "lg:grid-cols-4" : ""}`}
      >
        {categories.map((category) => {
          return (
            <li
              key={category._id}
              className="max-sm:last:odd:col-span-2"
            >
              <Link
                href={`/category/${category.slug}/`}
                className="group relative flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition-transform duration-300 ease-out after:pointer-events-none after:absolute after:inset-0 after:rounded-card after:opacity-0 after:shadow-lift after:transition-opacity after:duration-300 hover:-translate-y-1 hover:after:opacity-100"
              >
                {/* Fixed height (not an aspect ratio) so every tile's picture is the same size,
                    including the full-width tile on phones. */}
                <div className="relative h-32 overflow-hidden sm:h-40 lg:h-48">
                  {hasImage(category.image) ? (
                    // Whole photo with breathing room (not cropped): category photos are product shots on white.
                    <SanityImage
                      image={category.image}
                      width={200}
                      sizes="(min-width: 1024px) 160px, (min-width: 640px) 128px, 104px"
                      fallbackAlt={category.name}
                      className="absolute inset-0 size-full object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-4"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-blush text-crimson">
                      <Package
                        aria-hidden
                        className="size-10 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 sm:size-12"
                      />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-center px-3 py-2.5 sm:px-4 sm:py-3">
                  <h3 className="text-lg leading-tight uppercase sm:text-xl">
                    {category.name}
                  </h3>
                  <p className="text-xs text-muted sm:text-sm">
                    {category.productCount}{" "}
                    {category.productCount === 1 ? "product" : "products"}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
