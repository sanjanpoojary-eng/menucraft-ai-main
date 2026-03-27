import { useTheme } from "next-themes";

interface MenuCraftLogoProps {
  className?: string;
  showText?: boolean;
  textClassName?: string;
}

export const MenuCraftLogo = ({ 
  className = "h-12 w-auto", 
  showText = true,
  textClassName = "text-2xl font-bold text-gray-900"
}: MenuCraftLogoProps) => {
  const { theme } = useTheme();
  
  // Use dark logo for dark theme, light logo for light theme
  const logoSrc = theme === 'dark' 
    ? '/menucraft_lighttheam_logo.png' 
    : '/menucraft_darktheam_logo.png';

  return (
    <div className="flex items-center space-x-2">
      <img 
        src={logoSrc} 
        alt="MenuCraft Logo" 
        className={className}
      />
      {showText && (
        <span className={textClassName}>MenuCraft</span>
      )}
    </div>
  );
};