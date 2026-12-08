import { fireEvent, screen } from "@testing-library/react";
import Configs from "@/lib/components/Configs";
import { useSortingConfig, useSortingConfigDispatch } from "@/lib/reducers/configs/sortingConfig";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function SortingConfigProbe() {
    const sortingConfig = useSortingConfig();

    return <p>{`sorting-config:${sortingConfig}`}</p>;
}

function OpenSortingConfigButton({ value }: { value: "weapon" | "armor" }) {
    const setSortingConfig = useSortingConfigDispatch();

    return (
        <button onClick={() => setSortingConfig({ value })}>
            {`open-${value}`}
        </button>
    );
}

describe("Configs", () => {
    it("renders the wiki target radios with wikiGG checked by default", () => {
        renderWithProviders(<Configs />);

        expect(screen.getByRole("heading", { name: "Configs" })).toBeTruthy();

        expect(
            (screen.getByLabelText("wiki.gg") as HTMLInputElement).checked,
        ).toBe(true);
        expect(
            (screen.getByLabelText("FextraLife") as HTMLInputElement).checked,
        ).toBe(false);
        expect(
            (screen.getByLabelText("Wikidot") as HTMLInputElement).checked,
        ).toBe(false);
        expect(
            (screen.getByLabelText("Fandom") as HTMLInputElement).checked,
        ).toBe(false);
    });

    it("switches the wiki target when another radio is selected", () => {
        renderWithProviders(<Configs />);

        fireEvent.click(screen.getByLabelText("Fandom"));

        expect(
            (screen.getByLabelText("Fandom") as HTMLInputElement).checked,
        ).toBe(true);
        expect(
            (screen.getByLabelText("wiki.gg") as HTMLInputElement).checked,
        ).toBe(false);
    });

    it("switches to each wiki target when its radio is selected", () => {
        renderWithProviders(<Configs />);

        for (const label of ["FextraLife", "Wikidot", "wiki.gg", "Fandom"]) {
            fireEvent.click(screen.getByLabelText(label));

            expect(
                (screen.getByLabelText(label) as HTMLInputElement).checked,
            ).toBe(true);
        }
    });

    it("renders the weapon sorting panel when the sorting config is weapon", () => {
        renderWithProviders(
            <>
                <OpenSortingConfigButton value="weapon" />
                <Configs />
                <SortingConfigProbe />
            </>,
        );

        fireEvent.click(screen.getByText("open-weapon"));

        expect(screen.getByText("sorting-config:weapon")).toBeTruthy();
        expect(
            screen.getByRole("heading", { name: "Weapon Sorting" }),
        ).toBeTruthy();
    });

    it("renders the armor sorting panel when the sorting config is armor", () => {
        renderWithProviders(
            <>
                <OpenSortingConfigButton value="armor" />
                <Configs />
                <SortingConfigProbe />
            </>,
        );

        fireEvent.click(screen.getByText("open-armor"));

        expect(screen.getByText("sorting-config:armor")).toBeTruthy();
        expect(screen.getByText("Armor Sorting")).toBeTruthy();
    });

    it("renders no sorting panel when the sorting config is none", () => {
        renderWithProviders(
            <>
                <Configs />
                <SortingConfigProbe />
            </>,
        );

        expect(screen.getByText("sorting-config:none")).toBeTruthy();
        expect(
            screen.queryByRole("heading", { name: "Weapon Sorting" }),
        ).toBeNull();
        expect(screen.queryByText("Armor Sorting")).toBeNull();
    });
});
