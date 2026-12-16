export const categories = ["Все торты", "Кубики", "Круглые"] as const;
export type Cake = {
  id: string;
  name: string;
  category: "Кубики" | "Круглые";
  description: string;
};
export const cakes: Cake[] = [
  {
    id: "hero",
    name: "Лесная сказка",
    category: "Кубики",
    description:
      "Среди ёлочек и грибов прячутся лесные жители. На вершине трёх ярусов стоит маленький домик.",
  },
  {
    id: "magic",
    name: "Школа волшебства",
    category: "Круглые",
    description:
      "Синий торт с волшебной палочкой, совой и фигурками юных чародеев.",
  },
  {
    id: "pastel",
    name: "Праздник зверят",
    category: "Кубики",
    description:
      "Ярусы из разноцветных кубиков со звёздами, шариками и фигурками зверят.",
  },
  {
    id: "stars",
    name: "Звёздный вечер",
    category: "Круглые",
    description:
      "На розово-жёлтом фоне рассыпаны разноцветные звёзды и сердечки.",
  },
  {
    id: "pups",
    name: "Команда щенков",
    category: "Круглые",
    description: "На светлом торте видны розовые следы лап и фигурки щенков.",
  },
  {
    id: "spots",
    name: "Леди в горошек",
    category: "Круглые",
    description:
      "Красные буквы в чёрный горошек и две фигурки в масках на белом фоне.",
  },
];
