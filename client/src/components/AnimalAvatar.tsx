const AVATAR_IMAGES: Record<string, string> = {
  "🐔": "/animals/chicken.svg",
  "🐓": "/animals/rooster.svg",
  "🐤": "/animals/chick.svg",
  "🐥": "/animals/duckling.svg",
  "🦢": "/animals/swan.svg",
  "🦃": "/animals/turkey.svg",
  "🦚": "/animals/peacock.svg",
  "🦆": "/animals/duck.svg",
};

const AVATAR_NAMES: Record<string, string> = {
  "🐔": "Galinha",
  "🐓": "Galo",
  "🐤": "Pintinho",
  "🐥": "Patinho",
  "🦢": "Cisne",
  "🦃": "Peru",
  "🦚": "Pavão",
  "🦆": "Pato",
};

interface AnimalAvatarProps {
  avatar?: string;
  className?: string;
  alt?: string;
}

export function AnimalAvatar({ avatar = "🐔", className = "", alt }: AnimalAvatarProps) {
  const src = AVATAR_IMAGES[avatar];
  if (!src) return <span className={className} role="img" aria-label={alt || "Avatar"}>{avatar}</span>;
  return <img src={src} alt={alt || AVATAR_NAMES[avatar] || "Animal"} className={`object-contain ${className}`} draggable={false} />;
}

export function avatarName(avatar: string) {
  return AVATAR_NAMES[avatar] || "Animal";
}

export default AnimalAvatar;
