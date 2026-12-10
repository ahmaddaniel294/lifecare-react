interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
  darkText?: boolean;
}

const sizeClasses = {
  sm: 'h-8 w-24',
  md: 'h-10 w-32',
  lg: 'h-14 w-44',
};

export default function BrandLogo({ size = 'md' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center overflow-hidden rounded-md bg-white p-0.5 ${sizeClasses[size]}`}>
      <img
        src="/lifemedia-logo.png"
        alt="LifeMedia"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
