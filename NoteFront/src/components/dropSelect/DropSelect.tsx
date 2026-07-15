import { ReactNode, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { setNoteSelected } from "../../store/slice";
import { notesService } from "../../store/actions";
import "./dropSelect.css";

import {
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  useTheme,
} from "@mui/material";
import MenuItem from "@mui/material/MenuItem";

const DropSelect = () => {
  const theme = useTheme();
  const dispatch: AppDispatch = useDispatch();
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );
  const [options, setOptions] = useState<TLanguage[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>("");

  useEffect(() => {
    notesService.getListLangues().then((res) => {
      const languages = res?.data as TLanguage[];
      setOptions(languages);
      const matchedLanguage = languages.find(
        (l) => l.label === noteSelected?.type
      );
      setSelectedValue(matchedLanguage ? matchedLanguage.value : "");
    });
  }, [noteSelected]);

  const handleChange = (event: SelectChangeEvent<string>) => {
    const newValue = event.target.value;
    const matchedOption = options.find((opt) => opt.value === newValue);
    const updatedNote = {
      ...noteSelected,
      type: matchedOption ? matchedOption.label : "string",
    };
    dispatch(setNoteSelected(updatedNote));
    dispatch(notesService.updateNote(updatedNote as TNote));
    setSelectedValue(newValue);
  };
  return (
    <Select
      value={selectedValue}
      onChange={handleChange}
      color="secondary"
      style={{
        height: "40px",
        minHeight: "40px",
      }}
    >
      <MenuItem value="Markdown">
        <em>Markdown</em>
      </MenuItem>
      {options
        ? options.map((option, i) => (
            <MenuItem key={i} value={option.value}>
              {option.label}
            </MenuItem>
          ))
        : null}
    </Select>
  );
};

export default DropSelect;
