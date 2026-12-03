"use client";
import { useState } from "react";
import ProductsTable from "@/components/leads/ProductsTable";
import ContactTable from "@/components/leads/ContactTable";
import DistributionTable from "@/components/leads/DistributionTable";

export default function LeadsPage() {
    const [activeTab, setActiveTab] = useState("products");

    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-2xl font-black">Leads</h1>
                <p className="text-sm text-gray-500">Website enquiries from the main site, by type.</p>
            </div>
            {/* Tabs */}
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Lead types">
                {[
                    { id: "products", label: "Product Leads" },
                    { id: "contact", label: "Contact Leads" },
                    { id: "distribution", label: "Distribution Leads" },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${activeTab === tab.id
                                ? "bg-[#D6312F] text-white"
                                : "border bg-white text-gray-600 hover:bg-gray-50"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tables */}
            {activeTab === "products" && <ProductsTable />}
            {activeTab === "contact" && <ContactTable />}
            {activeTab === "distribution" && <DistributionTable />}
        </div>
    );
}
