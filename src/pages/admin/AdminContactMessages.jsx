
import { useEffect, useState } from "react";
import {
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
  Eye,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  X,
  MessageSquare,
} from "lucide-react";

import api from "../../services/api";
import "./AdminContactMessages.css";

function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMessages = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/admin/contact-messages?page=${page}`
      );

      const result = response.data;

      setMessages(result.data || []);
      setCurrentPage(result.current_page || page);
      setLastPage(result.last_page || 1);
    } catch (err) {
      console.error("Failed to load contact messages:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load contact messages. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages(currentPage);
  }, [currentPage]);

  const handleOpenMessage = async (message) => {
    setSelectedMessage(message);

    if (message.status === "unread") {
      await updateStatus(message.id, "read", false);
    }
  };

  const updateStatus = async (id, status, showError = true) => {
    try {
      setUpdatingId(id);

      const response = await api.patch(
        `/admin/contact-messages/${id}`,
        { status }
      );

      const updatedMessage = response.data.data;

      setMessages((previous) =>
        previous.map((message) =>
          message.id === id ? updatedMessage : message
        )
      );

      setSelectedMessage((previous) =>
        previous?.id === id ? updatedMessage : previous
      );
    } catch (err) {
      console.error("Failed to update message:", err);

      if (showError) {
        alert(
          err.response?.data?.message ||
            "Unable to update message status."
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/admin/contact-messages/${id}`);

      setMessages((previous) =>
        previous.filter((message) => message.id !== id)
      );

      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }

      if (messages.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        fetchMessages(currentPage);
      }
    } catch (err) {
      console.error("Failed to delete message:", err);
      alert(
        err.response?.data?.message ||
          "Unable to delete this message."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusLabel = (status) => {
    if (status === "unread") return "Unread";
    if (status === "read") return "Read";
    if (status === "replied") return "Replied";
    return status;
  };

  const unreadCount = messages.filter(
    (message) => message.status === "unread"
  ).length;

  return (
    <div className="admin-messages-page">
      <div className="admin-messages-header">
        <div>
          <span className="admin-messages-eyebrow">
            CUSTOMER SUPPORT
          </span>

          <h1>Contact Messages</h1>

          <p>
            View and manage messages sent by your customers.
          </p>
        </div>

        <button
          className="messages-refresh-btn"
          onClick={() => fetchMessages(currentPage)}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="messages-summary">
        <div className="messages-summary-icon">
          <MessageSquare size={23} />
        </div>

        <div>
          <span>Messages on this page</span>
          <strong>{messages.length}</strong>
        </div>

        <div className="messages-summary-divider" />

        <div className="messages-summary-icon unread-icon">
          <Mail size={23} />
        </div>

        <div>
          <span>Unread on this page</span>
          <strong>{unreadCount}</strong>
        </div>
      </div>

      {error && (
        <div className="messages-error">
          {error}
          <button onClick={() => fetchMessages(currentPage)}>
            Try Again
          </button>
        </div>
      )}

      <div className="messages-content">
        <div className="messages-list-header">
          <div>
            <h2>Customer Inbox</h2>
            <span>Latest customer messages</span>
          </div>
        </div>

        {loading ? (
          <div className="messages-loading">
            <RefreshCw className="messages-spin" size={25} />
            <p>Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="messages-empty">
            <MailOpen size={45} />
            <h3>No messages yet</h3>
            <p>
              Customer messages sent through the Contact page will
              appear here.
            </p>
          </div>
        ) : (
          <div className="messages-table-wrapper">
            <table className="messages-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {messages.map((message) => (
                  <tr
                    key={message.id}
                    className={
                      message.status === "unread"
                        ? "message-unread-row"
                        : ""
                    }
                  >
                    <td>
                      <div className="message-customer">
                        <div className="message-avatar">
                          {message.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>{message.name}</strong>
                          <span>{message.email}</span>
                        </div>
                      </div>
                    </td>

                    <td className="message-subject">
                      {message.subject}
                    </td>

                    <td className="message-date">
                      {formatDate(message.created_at)}
                    </td>

                    <td>
                      <span
                        className={`message-status status-${message.status}`}
                      >
                        {getStatusLabel(message.status)}
                      </span>
                    </td>

                    <td>
                      <div className="message-actions">
                        <button
                          className="message-view-btn"
                          title="View message"
                          onClick={() => handleOpenMessage(message)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="message-delete-btn"
                          title="Delete message"
                          onClick={() => handleDelete(message.id)}
                          disabled={deletingId === message.id}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && messages.length > 0 && (
          <div className="messages-pagination">
            <span>
              Page {currentPage} of {lastPage}
            </span>

            <div>
              <button
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage <= 1 || loading}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <button
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage >= lastPage || loading}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedMessage && (
        <div
          className="message-modal-overlay"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="message-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="message-modal-header">
              <div>
                <span>CUSTOMER MESSAGE</span>
                <h2>Message Details</h2>
              </div>

              <button
                className="message-modal-close"
                onClick={() => setSelectedMessage(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="message-modal-body">
              <div className="message-detail-row">
                <span>Customer Name</span>
                <strong>{selectedMessage.name}</strong>
              </div>

              <div className="message-detail-row">
                <span>Email Address</span>
                <a href={`mailto:${selectedMessage.email}`}>
                  {selectedMessage.email}
                </a>
              </div>

              <div className="message-detail-row">
                <span>Subject</span>
                <strong>{selectedMessage.subject}</strong>
              </div>

              <div className="message-detail-row">
                <span>Date</span>
                <strong>
                  {formatDate(selectedMessage.created_at)}
                </strong>
              </div>

              <div className="message-detail-row">
                <span>Status</span>
                <strong>
                  {getStatusLabel(selectedMessage.status)}
                </strong>
              </div>

              <div className="message-full-text">
                <span>Message</span>
                <p>{selectedMessage.message}</p>
              </div>
            </div>

            <div className="message-modal-actions">
              {selectedMessage.status !== "read" && (
                <button
                  className="message-mark-read-btn"
                  onClick={() =>
                    updateStatus(selectedMessage.id, "read")
                  }
                  disabled={updatingId === selectedMessage.id}
                >
                  <Eye size={17} />
                  Mark as Read
                </button>
              )}

              {selectedMessage.status !== "replied" && (
                <button
                  className="message-replied-btn"
                  onClick={() =>
                    updateStatus(selectedMessage.id, "replied")
                  }
                  disabled={updatingId === selectedMessage.id}
                >
                  <CheckCircle size={17} />
                  Mark as Replied
                </button>
              )}

              <a
                className="message-reply-email-btn"
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.subject}`
                )}`}
              >
                <Mail size={17} />
                Reply by Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminContactMessages;
