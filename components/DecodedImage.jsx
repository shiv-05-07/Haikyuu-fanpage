'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { isImageDecoded } from '@/lib/imagePreloader';

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function DecodedImage({
  src,
  alt = '',
  className = '',
  loading = 'eager',
  decoding = 'async',
  fetchPriority,
  referrerPolicy = 'no-referrer',
  width,
  height,
  onError,
  ...rest
}) {
  const imgRef = useRef(null);
  const [ready, setReady] = useState(
    () => fetchPriority === 'high' || isImageDecoded(src)
  );

  useIsoLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setReady(true);
    }
  }, [src]);

  const handleLoad = () => {
    const el = imgRef.current;
    if (el && typeof el.decode === 'function') {
      el.decode()
        .catch(() => {})
        .finally(() => setReady(true));
    } else {
      setReady(true);
    }
  };

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy={referrerPolicy}
      onLoad={handleLoad}
      onError={onError}
      className={`${className} transition-opacity duration-200 ease-out ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
      {...rest}
    />
  );
}
