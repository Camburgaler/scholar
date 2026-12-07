import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import VirtualizedTable from "@/lib/components/common/VirtualizedTable";
import { VirtualizedTableColumn } from "@/lib/components/common/VirtualizedTable.types";

interface Row {
    id: string;
    name: string;
    weight: number;
    requirement: number;
}

const rows: Row[] = [
    { id: "a", name: "Club", weight: 4, requirement: 0 },
    { id: "b", name: "Dagger", weight: 0.5, requirement: 5 },
    { id: "c", name: "Estoc", weight: 3, requirement: 0 },
];

const columns: VirtualizedTableColumn<Row>[] = [
    {
        id: "name",
        header: "Name",
        accessor: (row) => row.name,
    },
    {
        id: "weight",
        header: "Weight",
        accessor: (row) => row.weight,
        align: "right",
    },
    {
        id: "requirement",
        header: "Req",
        accessor: (row) => row.requirement,
        align: "right",
        cell: (row, value) => <b>{`${row.name}: ${value}`}</b>,
    },
    {
        id: "locked",
        header: "Locked",
        accessor: () => 0,
        sortable: false,
    },
];

function renderTable(overrides: Partial<Parameters<typeof VirtualizedTable<Row>>[0]> = {}) {
    return render(
        <VirtualizedTable<Row>
            data={rows}
            columns={columns}
            getRowId={(row) => row.id}
            {...overrides}
        />,
    );
}

describe("VirtualizedTable", () => {
    it("renders headers and one row per data entry", () => {
        renderTable();

        ["Name", "Weight", "Req", "Locked"].forEach((header) => {
            expect(screen.getByRole("columnheader", { name: header })).toBeTruthy();
        });

        rows.forEach((row) => {
            expect(screen.getByText(row.name)).toBeTruthy();
        });
    });

    it("renders a dash for zero and undefined values in non-first columns", () => {
        renderTable();

        const zeroCell = screen.getByRole("cell", { name: "Club" })
            .parentElement!.querySelectorAll("td")[3];

        expect(zeroCell.textContent).toBe("-");
    });

    it("renders custom cell content in non-first columns", () => {
        renderTable();

        expect(screen.getByText("Dagger: 5")).toBeTruthy();
    });

    it("sorts ascending on the first click and descending on the second", () => {
        renderTable();

        const nameHeader = screen.getByRole("button", { name: "Name" });
        const headerCell = nameHeader.closest("th") as HTMLTableCellElement;

        expect(headerCell.getAttribute("aria-sort")).toBe("none");

        fireEvent.click(nameHeader);

        expect(headerCell.getAttribute("aria-sort")).toBe("ascending");
        expect(nameHeader.textContent).toContain("▲");

        let firstRowName = screen.getAllByRole("row")[1].querySelector("td")!
            .textContent;
        expect(firstRowName).toBe("Club");

        fireEvent.click(nameHeader);

        expect(headerCell.getAttribute("aria-sort")).toBe("descending");
        expect(nameHeader.textContent).toContain("▼");

        firstRowName = screen.getAllByRole("row")[1].querySelector("td")!
            .textContent;
        expect(firstRowName).toBe("Estoc");
    });

    it("sorts numerically for number accessors", () => {
        renderTable();

        fireEvent.click(screen.getByRole("button", { name: "Weight" }));

        const firstRowName = screen.getAllByRole("row")[1].querySelector("td")!
            .textContent;

        expect(firstRowName).toBe("Dagger");
    });

    it("does nothing when a non-sortable column is clicked", () => {
        renderTable();

        const lockedHeader = screen.getByRole("columnheader", {
            name: "Locked",
        });

        expect(lockedHeader.querySelector("button")).toBeNull();

        fireEvent.click(lockedHeader);

        expect(lockedHeader.getAttribute("aria-sort")).toBe("none");
    });

    it("respects an initial sort configuration", () => {
        renderTable({
            initialSort: { columnId: "weight", direction: "desc" },
        });

        const weightHeader = screen.getByRole("button", { name: /Weight/ });

        expect(
            weightHeader.closest("th")!.getAttribute("aria-sort"),
        ).toBe("descending");

        const firstRowName = screen.getAllByRole("row")[1].querySelector("td")!
            .textContent;

        expect(firstRowName).toBe("Club");
    });

    it("does not sort non-sortable columns even with an initial sort", () => {
        renderTable({
            initialSort: { columnId: "locked", direction: "asc" },
        });

        rows.forEach((row) => {
            expect(screen.getByText(row.name)).toBeTruthy();
        });
    });

    it("renders the empty message when there is no data", () => {
        renderTable({ data: [] });

        expect(screen.getByText("No results found.")).toBeTruthy();
    });

    it("renders a custom empty message", () => {
        renderTable({ data: [], emptyMessage: "Nothing here!" });

        expect(screen.getByText("Nothing here!")).toBeTruthy();
    });

    it("renders bottom padding rows when the data exceeds the viewport", () => {
        const manyRows: Row[] = Array.from({ length: 200 }, (_, index) => ({
            id: `row-${index}`,
            name: `Weapon ${index}`,
            weight: index,
            requirement: 0,
        }));

        renderTable({ data: manyRows, rowHeight: 30 });

        const renderedRowCount = screen.getAllByRole("row").length;

        expect(renderedRowCount).toBeGreaterThan(1);
        expect(renderedRowCount).toBeLessThan(manyRows.length);
    });
});
