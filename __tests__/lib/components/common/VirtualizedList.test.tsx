import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import VirtualizedList from "@/lib/components/common/VirtualizedList";

interface Item {
    name: string;
    value: number;
}

const items: Item[] = [
    { name: "Broadsword", value: 1 },
    { name: "Claymore", value: 2 },
    { name: "Uchigatana", value: 3 },
    { name: "Zweihander", value: 4 },
    { name: "Rapier", value: 5 },
];

function renderList(overrides: Partial<Parameters<typeof VirtualizedList<Item>>[0]> = {}) {
    return render(
        <VirtualizedList<Item>
            list={items}
            searchboxPlaceholder="Search weapons..."
            renderFunc={(item: Item) => (
                <p>{`${item.name}:${item.value}`}</p>
            )}
            filterFunc={(item: Item, searchStr: string) =>
                item.name.toLowerCase().includes(searchStr)
            }
            {...overrides}
        />,
    );
}

describe("VirtualizedList", () => {
    it("renders every item when the search is empty", () => {
        renderList();

        items.forEach((item) => {
            expect(screen.getByText(`${item.name}:${item.value}`)).toBeTruthy();
        });
    });

    it("renders the searchbox with the given placeholder", () => {
        renderList();

        expect(
            screen.getByPlaceholderText("Search weapons..."),
        ).toBeTruthy();
    });

    it("falls back to a default placeholder", () => {
        renderList({ searchboxPlaceholder: undefined });

        expect(screen.getByPlaceholderText("Search...")).toBeTruthy();
    });

    it("filters items by the search string", () => {
        renderList();

        fireEvent.change(screen.getByPlaceholderText("Search weapons..."), {
            target: { value: "sword" },
        });

        expect(screen.getByText("Broadsword:1")).toBeTruthy();
        expect(screen.queryByText("Claymore:2")).toBeNull();
        expect(screen.queryByText("Uchigatana:3")).toBeNull();
    });

    it("trims and lowercases the search string", () => {
        renderList();

        fireEvent.change(screen.getByPlaceholderText("Search weapons..."), {
            target: { value: "  UCHI " },
        });

        expect(screen.getByText("Uchigatana:3")).toBeTruthy();
        expect(screen.queryByText("Broadsword:1")).toBeNull();
    });

    it("keeps every item when no filter function is provided", () => {
        renderList({ filterFunc: undefined });

        fireEvent.change(screen.getByPlaceholderText("Search weapons..."), {
            target: { value: "anything" },
        });

        items.forEach((item) => {
            expect(screen.getByText(`${item.name}:${item.value}`)).toBeTruthy();
        });
    });

    it("renders a fallback message when no render function is provided", () => {
        renderList({ renderFunc: undefined });

        expect(screen.getByText("No render function provided.")).toBeTruthy();
    });
});
