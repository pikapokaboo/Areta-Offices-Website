import { useImageSrc } from '../../services/media';

/** <img> that also understands images uploaded from the dashboard ("media:<id>"). */
export default function Img({ src, alt = '', ...props }) {
  const resolved = useImageSrc(src);
  if (!resolved) return <span className={`img-loading ${props.className ?? ''}`} aria-label={alt} role="img" />;
  return <img src={resolved} alt={alt} {...props} />;
}
