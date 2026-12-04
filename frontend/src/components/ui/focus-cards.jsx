import React, { useState } from "react";
import { Link } from "@/components/link";
import RecipeImage from "@/components/recipe-image";
import { cn } from "@/lib/utils";

export const Card = React.memo(
  ({
    card,
    index,
    hovered,
    setHovered
  }) => (
    <Link
      to={card.href}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(index)}
      onBlur={() => setHovered(null)}
      className={cn(
        "rounded-2xl relative block overflow-hidden h-72 md:h-96 w-full motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out",
        hovered !== null && hovered !== index && "motion-safe:blur-sm motion-safe:scale-[0.98] opacity-80"
      )}
    >
      <RecipeImage src={card.src} alt="" className="absolute inset-0" />
      <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/70 via-black/10 to-transparent px-5 py-6">
        <div className="flex flex-col gap-1 text-white">
          <span className="font-heading text-xl font-medium md:text-2xl">{card.title}</span>
          {card.subtitle && <span className="text-sm text-white/80">{card.subtitle}</span>}
        </div>
      </div>
    </Link>
  )
);

Card.displayName = "Card";

export function FocusCards({
  cards
}) {
  // la carte survolée, les autres sont floutées
  const [hovered, setHovered] = useState(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
      {cards.map((card, index) => (
        <Card
          key={card.href}
          card={card}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
        />
      ))}
    </div>
  );
}
