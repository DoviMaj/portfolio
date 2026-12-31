import type { Picture } from "../content/pictures";

interface PhotoProps {
  picture: Picture;
  alt: string;
  className?: string;
  // For the picture that is on the screen first.
  isUrgent?: boolean;
}

export default function Photo({ picture, alt, className, isUrgent = false }: PhotoProps) {
  return (
    <img
      src={picture.url}
      width={picture.width}
      height={picture.height}
      alt={alt}
      className={className}
      loading={isUrgent ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
