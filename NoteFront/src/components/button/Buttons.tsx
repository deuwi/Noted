import { Button, Theme } from "@mui/material";
import "./button.css";

type DefaultButtonProps = {
  onClick: () => void;
  icon: React.ReactNode;
  ariaLabel: string;
  theme?: Theme;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;
const DefaultButton = ({
  onClick,
  icon,
  ariaLabel,
  theme,
}: DefaultButtonProps) => (
  <Button
    onClick={onClick}
    aria-label={ariaLabel}
    title={ariaLabel}
    sx={{
      p: 0,
      m: 0,
      minWidth: "40px",
      width: "40px",
      minHeight: "40px",
      height: "40px",
      borderRadius: `${theme?.custom?.borderRadius.small || 4}px`,
      color: theme?.palette.text.primary,
      backgroundColor:
        theme?.palette.mode === "dark"
          ? theme?.palette.grey[800]
          : theme?.palette.grey[300],
      "&:hover": {
        backgroundColor: theme?.palette.action.hover,
        color: theme?.palette.secondary.main,
      },
    }}
    variant="contained"
    color="primary"
  >
    {icon}
  </Button>
);

export default Button;
export { DefaultButton };
