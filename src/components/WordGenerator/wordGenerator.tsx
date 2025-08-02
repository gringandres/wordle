import { generate } from "random-words";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import TextField from "@mui/material/TextField";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useState, useEffect, useRef } from "react";
import Button from "@mui/material/Button";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import Alert from "@mui/material/Alert";
import Modal from "@mui/material/Modal";
import Typography from "@mui/material/Typography";

const LETTER_CLASSES = ["f", "s", "t", "fo", "fi"];
const CLASSNAME_LETTER = [
  "first-letter-block-f",
  "second-letter-block-s",
  "third-letter-block-t",
  "fourth-letter-block-fo",
  "fifth-letter-block-fi",
];

const style = {
  position: "absolute",
  top: "45%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 350,
  height: 100,
  boxShadow: 24,
  p: 4,
};

const AlertBanner = ({
  setAlert,
  severity,
}: {
  setAlert: (value: boolean) => void;
  severity: "error" | "warning" | "info" | "success";
}) => {
  return (
    <Alert
      severity={severity}
      onClose={() => setAlert(false)}
      sx={{ position: "fixed", top: "5%", width: "50%", left: "25%" }}
    >
      <Typography id="alert-text" variant="h5" component="h2">
        There is an empty box
      </Typography>
    </Alert>
  );
};

const WordGenerator = () => {
  const [letters, setLetters] = useState({
    firstLetter: "",
    secondLetter: "",
    thirdLetter: "",
    fourthLetter: "",
    fifthLetter: "",
  });
  const [initialRandomWord, setInitialRandomWord] = useState<
    { letter: string; postion: number }[]
  >([]);
  const [counterTries, setCounterTries] = useState(0);
  const [winner, setWinner] = useState(false);
  const [formResetKey, setFormResetKey] = useState(Date.now()); //key to re-render
  const [alert, setAlert] = useState(false);
  const [open, setOpen] = useState(false);

  const { width, height } = useWindowSize();
  const mapLetters = useRef(new Map<string, string>()); // useRef to avoid re-render everytime the components does this,
  const mapResult = useRef(new Map<string, string>()); //mapLetters.current is a mutable ref (not part of React's reactive state system).
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    generateNewWord();
  }, []);

  const generateNewWord = () => {
    const randomWord = generate({ minLength: 5, maxLength: 5 });
    const randomWordArray =
      typeof randomWord === "string" ? randomWord.split("") : [];
    const finalRandomWordArray = randomWordArray.map((letter, index) => {
      return { letter, postion: index + 1 };
    });
    setInitialRandomWord(finalRandomWordArray);
    mapLetters.current.clear(); // and clean all states if hitting refresh
    mapResult.current.clear();
    setLetters({
      firstLetter: "",
      secondLetter: "",
      thirdLetter: "",
      fourthLetter: "",
      fifthLetter: "",
    });
    setCounterTries(0);
    setWinner(false);
    setFormResetKey(Date.now());
    // setOpen(false);
  };

  const onSearchLetter = (letter: string) =>
    initialRandomWord.filter((letters) => letters.letter === letter);

  const onDisabled = (round: number) => round !== counterTries;

  const handleBoxColor = ({
    searchResults,
    index,
    className,
  }: {
    searchResults: { letter: string; postion: number }[];
    index: number;
    className: string;
  }) => {
    const expectedLetter = initialRandomWord[index];
    const key = `${className}${counterTries}`;
    if (searchResults.length < 0) return;
    let finalColor = "orange";
    let valueSet = false;
    searchResults.map((searchResult) => {
      console.log(searchResult, valueSet, expectedLetter);
      if (searchResult?.postion === expectedLetter?.postion && !valueSet) {
        finalColor = "green";
        valueSet = true;
      }
    });
    mapResult.current.set(key, finalColor);
  };

  const handleWinner = (values: string[]) => {
    const stringRandomWord = initialRandomWord.map((letters) => letters.letter);
    if (stringRandomWord.toString() === values.toString()) {
      setWinner(true);
      return setOpen(true);
    } else {
      setWinner(false);
    }
  };

  const handleOnSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.values(letters); // Pass to array so i can itarate at the bottom and not repeat code
    const emptyLetters = values.every((e) => e.length > 0);
    console.log("TEST", values);
    if (!emptyLetters) {
      return setAlert(true);
    }

    values.map((letter, index) => {
      const searchResults = onSearchLetter(letter);
      handleBoxColor({
        searchResults,
        index,
        className: CLASSNAME_LETTER[index],
      });
      return letter;
    });

    setAlert(false);
    handleWinner(values);
    setCounterTries(counterTries + 1);
    setLetters({
      firstLetter: "",
      secondLetter: "",
      thirdLetter: "",
      fourthLetter: "",
      fifthLetter: "",
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    refIndex: number,
    key: string,
    fieldKey: keyof typeof letters
  ) => {
    const value = e.target.value.slice(-1);
    mapLetters.current.set(key, value);
    setLetters((prev) => ({ ...prev, [fieldKey]: value }));

    if (value && inputRefs.current[refIndex + 1]) {
      inputRefs.current[refIndex + 1]?.focus();
    }
  };

  const handleWinningWord = () => {
    const toString = initialRandomWord
      .map((letters) => letters.letter)
      .toString()
      .split(",")
      .join("")
      .toUpperCase();

    return toString;
  };

  console.log("initialRandomWord", initialRandomWord);

  const renderRow = (rowIndex: number) => (
    <form key={`${formResetKey}-${rowIndex}`} onSubmit={handleOnSubmit}>
      {LETTER_CLASSES.map((key, colIndex) => {
        const mapKey = `${key}${rowIndex + 1}`;
        const refIndex = rowIndex * 5 + colIndex;
        const fieldKey = Object.keys(letters)[colIndex] as keyof typeof letters;

        return (
          <TextField
            key={mapKey}
            inputRef={(el) => (inputRefs.current[refIndex] = el)}
            id={`letter-input-${mapKey}`}
            maxRows={1}
            style={{
              width: 50,
              backgroundColor:
                mapResult.current.get(
                  `${CLASSNAME_LETTER[colIndex]}${rowIndex}`
                ) || "transparent",
              marginRight: "2px",
            }}
            value={mapLetters.current.get(
              `${LETTER_CLASSES[colIndex]}${rowIndex + 1}`
            )}
            onChange={(e) =>
              handleInputChange(
                e as React.ChangeEvent<HTMLInputElement>,
                refIndex,
                mapKey,
                fieldKey
              )
            }
            disabled={onDisabled(rowIndex)}
            className={`${CLASSNAME_LETTER[colIndex]}${rowIndex}`}
          />
        );
      })}
      <input type="submit" hidden />
    </form>
  );
  return (
    <>
      <Box>
        {alert && <AlertBanner severity="warning" setAlert={setAlert} />}
      </Box>
      <Modal
        open={open}
        sx={{
          "& .MuiBackdrop-root": {
            backgroundColor: "white",
          },
          ...style,
        }}
        onClose={() => setOpen(false)}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <>
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            textAlign="center"
          >
            Congratulations
          </Typography>
          <Typography
            id="modal-modal-description"
            sx={{ mt: 2 }}
            textAlign="center"
          >
            {handleWinningWord()} 🎉
          </Typography>
        </>
      </Modal>
      <Box display="flex" justifySelf="center" mt={15}>
        {winner && <Confetti width={width} height={height} />}
        <Card sx={{ width: 400, height: 400 }}>
          <CardContent>
            <Box
              display="flex"
              gap="10px"
              flexDirection="column"
              justifySelf="center"
            >
              {initialRandomWord.map((_, rowIndex) => renderRow(rowIndex))}
            </Box>
          </CardContent>
          <Button size="small" onClick={generateNewWord}>
            <RefreshIcon />
          </Button>
        </Card>
      </Box>
    </>
  );
};

export default WordGenerator;
