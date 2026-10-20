import '@mantine/core/styles.css';
import {MantineProvider} from "@mantine/core"
import Calculator from "./components/CalculatorExample.tsx";
import Homepage from "./components/Homepage.tsx";

export default function App() {
    return (
        <MantineProvider>
            <Homepage />
        </MantineProvider>
    );
}