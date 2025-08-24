"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useReactTable, getCoreRowModel, getGroupedRowModel, flexRender, ColumnDef, Row } from "@tanstack/react-table";

interface Stock {
    sector: string;
    symbol: string;
    particulars: string;
    purchasePrice: number;
    quantity: number;
    cmp: number;
    investment: number;
    presentValue: number;
    gainLoss: number;
    peRatio?: number;
    latestEarnings?: string;
    exchange?: string;
}

interface SectorTotal {
    [sector: string]: {
        presentValue: number;
        gainLoss: number;
        investment: number;
    };
}

export default function PortfolioTable() {
    const [updatedPortfolio, setUpdatedPortfolio] = useState<Stock[]>([]);
    const [sectorTotal, setSectorTotal] = useState<SectorTotal>({});

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const res = await fetch(process.env.NEXT_PUBLIC_BACKEND_URL!);
                const data = await res.json();

                if (isMounted) {
                    setUpdatedPortfolio(data.data.updatedPortfolio);
                    setSectorTotal(data.data.sectorTotal);
                }
            } catch (error) {
                if (isMounted) {
                    console.error("Failed to fetch portfolio data", error);
                }
            }
        };

        fetchData();
        const intervalId = setInterval(fetchData, 15000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

    const columns = useMemo<ColumnDef<Stock>[]>(
        () => [
            {
                accessorKey: "particulars",
                header: "Particulars",
            },
            {
                accessorKey: "purchasePrice",
                header: "Purchase Price",
                cell: (info) => info.getValue<number>().toFixed(2),
            },
            {
                accessorKey: "quantity",
                header: "Quantity",
            },
            {
                accessorKey: "cmp",
                header: "CMP",
                cell: (info) => info.getValue<number>().toFixed(2),
            },
            {
                accessorKey: "investment",
                header: "Investment",
                cell: (info) => info.getValue<number>().toFixed(2),
            },
            {
                accessorKey: "presentValue",
                header: "Present Value",
                cell: (info) => info.getValue<number>().toFixed(2),
            },
            {
                accessorKey: "gainLoss",
                header: "Gain/Loss",
                cell: (info) => info.getValue<number>().toFixed(2),
            },
        ],
        []
    );

    const table = useReactTable({
        data: updatedPortfolio,
        columns,
        // state: {
        //     grouping: ["sector"],
        // },
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
    });

    return (
        <table border={1} cellPadding={10} style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                            <th
                                key={header.id}
                                colSpan={header.colSpan}
                                className="bg-lime-200"
                                onClick={header.column.getToggleGroupingHandler()}
                            >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                            </th>
                        ))}
                    </tr>
                ))}
            </thead>

            <tbody>
                {table.getRowModel().rows.map((row: Row<Stock>) => {
                    return (
                        <tr key={row.id}>
                            <td className="text-center">{row.original.particulars}</td>
                            <td className="text-center">{row.original.purchasePrice}</td>
                            <td className="text-center">{row.original.quantity}</td>
                            <td className="text-center">{row.original.cmp}</td>
                            <td className="text-center">{row.original.investment}</td>
                            <td className="text-center">{row.original.presentValue}</td>
                            <td
                                className="text-center"
                                style={{ color: row.original.cmp > row.original.purchasePrice ? "green" : "red" }}
                            >
                                {row.original.cmp > row.original.purchasePrice ? "+" : ""}
                                {row.original.gainLoss}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
