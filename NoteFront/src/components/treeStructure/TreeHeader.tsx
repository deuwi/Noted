import React from "react";
import "./TreeHeader.css";
import SearchIcon from "@mui/icons-material/Search";
import { Box, Button, useTheme } from "@mui/material";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

type TreeHeaderProps = {
  closeAllRows: () => void;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  isSearching: boolean;
  setIsSearching: React.Dispatch<React.SetStateAction<boolean>>;
  addHandler: () => void;
};
enum EOpenComponent {
  SEARCH = "search",
  ADD = "add",
  CLOSEALLROW = "closeAllRows",
}
interface CustomButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  alt: string; // Adding a custom 'label' property as an optional attribute
}
function TreeHeader(props: TreeHeaderProps) {
  const theme = useTheme();
  const { closeAllRows, isSearching, setIsSearching } = props;

  const [openComponent, setOpenComponent] = React.useState<EOpenComponent>();
  const [isHoveringClose, setIsHoveringClose] = React.useState(false);

  const handdleOpenComponent = (key: EOpenComponent) => {
    console.log("key", key);
    if (key === openComponent) {
      setOpenComponent(undefined);
    } else {
      setOpenComponent(key);
    }
  };

  const buttonList: {
    key: EOpenComponent;
    button: React.ButtonHTMLAttributes<HTMLButtonElement>;
    cancelButton?: CustomButtonProps;
    alt?: string;
  }[] = [
    {
      key: EOpenComponent.CLOSEALLROW,
      button: {
        className: "toolbutton",
        onClick: closeAllRows,
        children: (
          <Box
            sx={{
              width: "18px",
              height: "18px",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Trait gauche de la flèche */}
            <Box
              sx={{
                position: "absolute",
                width: "8px",
                height: "2px",
                backgroundColor: "currentColor",
                left: "3px",
                top: "50%",
                transformOrigin: "left center",
                transform: isHoveringClose
                  ? "translateY(-50%) rotate(0deg)"
                  : "translateY(-50%) rotate(-45deg)",
                transition: "all 0.3s ease-in-out",
              }}
            />
            {/* Trait droit de la flèche */}
            <Box
              sx={{
                position: "absolute",
                width: "8px",
                height: "2px",
                backgroundColor: "currentColor",
                right: "3px",
                top: "50%",
                transformOrigin: "right center",
                transform: isHoveringClose
                  ? "translateY(-50%) rotate(0deg)"
                  : "translateY(-50%) rotate(45deg)",
                transition: "all 0.3s ease-in-out",
              }}
            />
          </Box>
        ),
      },
      alt: "Close all rows",
    },
    // {
    //   key: EOpenComponent.ADD,
    //   button: {
    //     className: "toolbutton",
    //     onClick: addHandler,
    //     children: <AddIcon />,
    //   },
    //   alt: "Add note",
    // },
    {
      key: EOpenComponent.SEARCH,
      button: {
        className: "toolbutton",
        onClick: () => {
          setIsSearching(true);
          handdleOpenComponent(EOpenComponent.SEARCH);
        },
        children: <SearchIcon />,
      },
      cancelButton: {
        alt: "Cancel",
        className: "toolbutton cancelButton",
        onClick: () => {
          setIsSearching(false);
          handdleOpenComponent(EOpenComponent.SEARCH);
        },
        children: <HighlightOffIcon titleAccess={EOpenComponent.SEARCH} />,
      },
      alt: "Search note",
    },
  ];

  return (
    <>
      {/* Boutons uniquement */}
      <Box
        sx={{
          display: "flex",
          gap: theme.spacing(1),
        }}
      >
        {buttonList!.map((button, index) => (
          <Button
            size="small"
            key={button.key ?? index}
            onClick={
              isSearching && button.cancelButton
                ? button.cancelButton.onClick
                : button.button.onClick
            }
            onMouseEnter={() => {
              if (button.key === EOpenComponent.CLOSEALLROW) {
                setIsHoveringClose(true);
              }
            }}
            onMouseLeave={() => {
              if (button.key === EOpenComponent.CLOSEALLROW) {
                setIsHoveringClose(false);
              }
            }}
            title={
              isSearching && button.cancelButton
                ? button.cancelButton.alt
                : button.alt
            }
            sx={{
              padding: 0,
              margin: 0,
              minWidth: "28px",
              width: "28px",
              height: "28px",
              borderRadius: `${theme.custom?.borderRadius.small || 4}px`,
              color: theme.palette.text.secondary,
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: "rgba(74, 222, 128, 0.1)",
                color: theme.palette.secondary.main,
              },
              "& .MuiSvgIcon-root": {
                fontSize: "18px",
              },
            }}
          >
            {isSearching && button.cancelButton
              ? button.cancelButton.children
              : button.button.children}
          </Button>
        ))}
      </Box>
    </>
  );
}

export default TreeHeader;
