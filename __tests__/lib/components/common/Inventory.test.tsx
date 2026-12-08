import { fireEvent, render, screen } from "@testing-library/react";
import { useReducer } from "react";
import Inventory from "@/lib/components/common/Inventory";
import { describe, expect, it, vi } from "vitest";

interface Item {
    id: number;
    name: string;
}

const allItems: Item[] = [
    { id: 1, name: "Alpha" },
    { id: 2, name: "Beta" },
    { id: 3, name: "Gamma" },
];

const defaultItem: Item = { id: 0, name: "Starter" };

type InventoryAction = {
    action: "add" | "remove";
    data: Item;
};

function inventoryReducer(
    inventory: Item[],
    action: InventoryAction,
): Item[] {
    const result = [...inventory];

    if (action.action === "add") {
        const existingIndex = result.findIndex(
            (item) => item.id === action.data.id,
        );

        if (existingIndex !== -1) {
            result[existingIndex] = action.data;

            return result;
        }

        result.push(action.data);
    } else {
        result.splice(result.indexOf(action.data), 1);
    }

    return result;
}

function InventoryHarness(props: {
    renderExtraContent?: Parameters<typeof Inventory<Item>>[0]["renderExtraContent"];
    isDefaultItem?: (item: Item) => boolean;
}) {
    const [inventory, setInventory] = useReducer(inventoryReducer, []);

    return (
        <Inventory<Item>
            title="Gadgets"
            allItems={allItems}
            inventory={inventory}
            setInventory={setInventory}
            defaultItem={defaultItem}
            isDefaultItem={
                props.isDefaultItem ?? ((item) => item.id === defaultItem.id)
            }
            sortingConfigValue="weapon"
            renderExtraContent={props.renderExtraContent}
            renderItemName={(item) => item.name}
            filterFunc={(item, searchStr) =>
                item.name.toLowerCase().includes(searchStr)
            }
        />
    );
}

describe("Inventory", () => {
    it("renders the title and every all-item entry", () => {
        render(<InventoryHarness />);

        expect(screen.getByRole("heading", { name: "Gadgets" })).toBeTruthy();

        allItems.forEach((item) => {
            expect(screen.getByText(item.name)).toBeTruthy();
        });
    });

    it("adds the default item to the inventory on mount", () => {
        render(<InventoryHarness />);

        expect(screen.getAllByText("Starter").length).toBe(1);
        expect(
            screen.getByPlaceholderText("Search inventory...").closest("div")!
                .parentElement!.querySelectorAll("p").length,
        ).toBe(1);
    });

    it("adds an item to the inventory from the all-items list", () => {
        render(<InventoryHarness />);

        fireEvent.click(screen.getByText("Beta").previousSibling as Element);

        expect(screen.getAllByText("Beta").length).toBe(2);
    });

    it("removes an item from the inventory", () => {
        render(<InventoryHarness />);

        fireEvent.click(screen.getByText("Beta").previousSibling as Element);
        fireEvent.click(screen.getAllByText("Beta")[0].nextSibling as Element);

        expect(screen.getAllByText("Beta").length).toBe(1);
    });

    it("does not render add or remove controls for the default item", () => {
        render(<InventoryHarness />);

        const starterInInventory = screen.getByText("Starter");

        expect(starterInInventory.nextSibling).toBeNull();
    });

    it("respects isDefaultItem for the controls", () => {
        render(<InventoryHarness isDefaultItem={(item) => item.id === 1} />);

        expect(screen.getByText("Alpha").previousSibling).toBeNull();
    });

    it("renders extra content with an update callback", () => {
        render(
            <InventoryHarness
                renderExtraContent={(item, updateFunc) => (
                    <button
                        onClick={() =>
                            updateFunc({ ...item, name: `${item.name}!` })
                        }
                    >
                        {`upgrade-${item.name}`}
                    </button>
                )}
            />,
        );

        expect(screen.getByText("upgrade-Starter")).toBeTruthy();

        fireEvent.click(screen.getByText("upgrade-Starter"));

        expect(screen.getByText("Starter!")).toBeTruthy();
    });

    it("renders a custom tooltip wrapper", () => {
        render(
            <Inventory
                title="Gadgets"
                allItems={allItems}
                inventory={[]}
                setInventory={vi.fn()}
                sortingConfigValue="weapon"
                renderTooltip={(_, children) => (
                    <div data-testid="tooltip-wrapper">{children}</div>
                )}
                renderItemName={(item) => item.name}
                filterFunc={(item, searchStr) =>
                    item.name.toLowerCase().includes(searchStr)
                }
            />,
        );

        expect(screen.getAllByTestId("tooltip-wrapper").length).toBe(
            allItems.length,
        );
    });

    it("filters both lists by the search string", () => {
        render(<InventoryHarness />);

        fireEvent.change(
            screen.getByPlaceholderText("Search all gadgets..."),
            { target: { value: "beta" } },
        );

        expect(screen.getByText("Beta")).toBeTruthy();
        expect(screen.queryByText("Alpha")).toBeNull();
        expect(screen.queryByText("Gamma")).toBeNull();
    });

    it("renders the search placeholders for both lists", () => {
        render(<InventoryHarness />);

        expect(screen.getByPlaceholderText("Search inventory...")).toBeTruthy();
        expect(
            screen.getByPlaceholderText("Search all gadgets..."),
        ).toBeTruthy();
    });

    it("renders the sorting configs button", () => {
        render(<InventoryHarness />);

        expect(screen.getAllByText("Sorting configs...").length).toBe(1);
    });
});
