"use client";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import RoleGuard from "@/components/RoleGuard";
import LeadDetailsCell from "@/components/leads/LeadDetailsCell";
import LegacyLeadDrawer from "@/components/leads/LegacyLeadDrawer";
import api from "@/lib/axios"; // your global axios instance
import { getStatusConfig, formatDate, formatTime } from "@/utils/func";
import { ToastContainer, toast } from 'react-toastify';

import {
    Eye,
    Trash2,
    Phone,
    Mail,
    Calendar,
    X,
    FileText,
    Bell,
} from "lucide-react";

export default function DistributionTable() {
    const { role } = useContext(AuthContext);
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [orderBy, setOrderBy] = useState("created_at");
    const [order, setOrder] = useState("desc");
    const [totalPages, setTotalPages] = useState(1);
    const [selectedLead, setSelectedLead] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false); // added loading state

    useEffect(() => {
        fetchData();
    }, [page, orderBy, order]);

    async function fetchData() {
        setLoading(true);
        try {
            const res = await api.get("/distribution", {
                params: { page, limit, orderBy, order },
            });
            setData(res.data.data);
            setTotalPages(res.data.pagination.totalPages);
        } catch (error) {
            if (error.response) {
                toast.error(error.response.data.message || "Failed to fetch leads");
            } else {
                toast.error("Network error. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    async function updateLeadStatus(id, e) {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.patch(`/distribution/${id}`, {
                status: e.target.value
            });
            if (res.status === 200) {
                toast.success("Status Updated successfully");
        return true;
            }
        } catch (error) {
            if (error.response) {
                toast.error(error.response.data.message || "Failed to update lead");
            } else {
                toast.error("Network error. Please try again.");
            }
        } finally {
            setLoading(false);
        }
      return false;
    }

  async function deleteLead(id, e) {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.delete(`/distribution/${id}`);
            if (res.status === 200) {
                setData((prev) => prev.filter((item) => item.id !== id));
                toast.success("Lead deleted successfully");
            }
        } catch (error) {
            if (error.response) {
                toast.error(error.response.data.message || "Failed to delete lead");
            } else {
                toast.error("Network error. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    const toggleOrder = (col) => {
        if (orderBy === col) {
            setOrder(order === "asc" ? "desc" : "asc");
        } else {
            setOrderBy(col);
            setOrder("asc");
        }
    };

    // Status picked in the side panel. A reply that already moved the lead only refreshes what is shown.
    const changeStatus = async (id, status, opts = {}) => {
      const previous = selectedLead ? selectedLead.status : undefined;
      const apply = (value) => {
        setSelectedLead((prev) => (prev && prev.id === id ? { ...prev, status: value } : prev));
        setData((prev) => prev.map((item) => (item.id === id ? { ...item, status: value } : item)));
      };
      apply(status);
      if (opts.fromReply) return;
      const ok = await updateLeadStatus(id, { preventDefault() {}, target: { value: status } });
      if (!ok && previous !== undefined) apply(previous);
    };

    const openModal = (lead) => {
        setSelectedLead(lead);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedLead(null);
    };

    return (
        <div className="bg-white border rounded-xl overflow-hidden relative">
            <ToastContainer />

            {/* Loading overlay */}
            {loading && (
                <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center z-50">
                    <div className="loader border-t-transparent border-solid rounded-full border-red-500 border-4 h-8 w-8 animate-spin"></div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Lead
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Contact
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Region of interest
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                Details
              </th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Status
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Date
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {data.length === 0 && !loading ? (
                            <tr>
                                <td
                                    colSpan="7"
                                    className="text-center py-6 text-gray-500"
                                >
                                    No data found
                                </td>
                            </tr>
                        ) : (
                            data.map((lead) => {
                                const statusConfig = getStatusConfig(lead.status);
                                return (
                                    <tr
                                        key={lead.id}
                                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={() => openModal(lead)}
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center space-x-3">
                                                <div>
                                                    <div className="font-medium text-gray-900">
                                                        {lead.full_name}
                                                    </div>
                                                    <div className="text-sm text-gray-600">
                                                        {lead.company}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="space-y-1">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <Mail size={14} className="mr-2 text-gray-400" />
                                                    {lead.email}
                                                </div>
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <Phone size={14} className="mr-2 text-gray-400" />
                                                    {lead.phone}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="max-w-xs">
                                                <div className="font-medium text-gray-900 truncate">
                                                    {lead.region_of_interest}
                                                </div>
                                                <div className="text-sm text-gray-600 truncate">
                                                    {lead?.message?.substring(0, 60)}...
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
<LeadDetailsCell lead={{ ...lead, region_of_interest: undefined }} />
</td>
<td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}
                                            >
                                                {statusConfig.icon}
                                                <span className="ml-1 capitalize">{lead.status}</span>
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="text-sm text-gray-900">
                                                {formatDate(lead.created_at)}
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                {formatTime(lead.created_at)}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openModal(lead);
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-[#D6312F] hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <RoleGuard allowedRoles={["superadmin", "admin", "editor"]}>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            deleteLead(lead.id, e);
                                                        }}
                                                        className="p-2 text-gray-400 hover:text-[#D6312F] hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </RoleGuard>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between p-4 border-t">
                <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                    Prev
                </button>
                <span>
                    Page {page} of {totalPages}
                </span>
                <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            <LegacyLeadDrawer
              kind="distribution"
              lead={showModal ? selectedLead : null}
              role={role}
              onClose={closeModal}
              onStatusChange={changeStatus}
            />
        </div>
    );
}
