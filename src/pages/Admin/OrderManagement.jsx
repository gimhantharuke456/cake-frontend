import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  message,
  Space,
  Popconfirm,
  Select,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import jsPDF from "jspdf";
import { autoTable } from "jspdf-autotable";
import { orderApi } from "@/api/orderApi";

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [messageApi, contextHolder] = message.useMessage();
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [form] = Form.useForm();

  const orderStatusOptions = [
    { value: "Pending", label: "Pending" },
    { value: "Confirmed", label: "Confirmed" },
    { value: "In Progress", label: "In Progress" },
    { value: "Out for Delivery", label: "Out for Delivery" },
    { value: "Delivered", label: "Delivered" },
    { value: "Cancelled", label: "Cancelled" },
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await orderApi.getAllOrders();
      setOrders(data.filter((order) => !order.deleted));
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await orderApi.updateOrder(id, { orderStatus: status });
      messageApi.success("Order status updated successfully");
      fetchOrders();
      setIsUpdateModalOpen(false);
      setSelectedOrder(null);
      form.resetFields();
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to update order status");
    }
  };

  const handleDeleteOrder = async (id) => {
    try {
      await orderApi.deleteOrder(id);
      messageApi.success("Order deleted successfully");
      fetchOrders();
    } catch (error) {
      console.error(error);
      messageApi.error("Failed to delete order");
    }
  };

  const handleViewImage = (imageUrl) => {
    setSelectedImageUrl(imageUrl);
    setIsImageModalOpen(true);
  };

  const handleExportToPDF = () => {
    const doc = new jsPDF();
    const headers = [
      "Order ID",
      "Customer Name",
      "Cake Type",
      "Flavor",
      "Size",
      "Theme",
      "Event Date",
      "Status",
      "Delivery Method",
      "Total Price",
      "Created At",
    ];
    const rows = orders.map((order) => [
      order._id.slice(-8).toUpperCase(),
      `${order.customerId?.firstName || "-"} ${
        order.customerId?.lastName || "-"
      }`,
      order.cakeType,
      order.flavor,
      order.size,
      order.theme,
      new Date(order.eventDate).toLocaleDateString(),
      order.orderStatus,
      order.deliveryMethod,
      `₹${order.totalPrice}`,
      new Date(order.createdAt).toLocaleDateString(),
    ]);

    doc.setFontSize(16);
    doc.text("Order Report", 105, 20, { align: "center" });
    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 30,
      theme: "striped",
      headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255] },
      margin: { top: 40 },
    });
    doc.save("orders-report.pdf");
  };

  const filteredAndSortedOrders = orders
    .filter(
      (order) =>
        order.customerId?.firstName
          .toLowerCase()
          .includes(searchText.toLowerCase()) ||
        order.customerId?.lastName
          .toLowerCase()
          .includes(searchText.toLowerCase()) ||
        order.cakeType.toLowerCase().includes(searchText.toLowerCase()) ||
        order.flavor.toLowerCase().includes(searchText.toLowerCase()) ||
        order.theme.toLowerCase().includes(searchText.toLowerCase())
    )
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const columns = [
    {
      title: "Order ID",
      dataIndex: "_id",
      key: "_id",
      render: (id) => id.slice(-8).toUpperCase(),
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("_id"),
      }),
    },
    {
      title: "Customer Name",
      dataIndex: "customerId",
      key: "customerId",
      render: (customer) =>
        `${customer?.firstName || "-"} ${customer?.lastName || "-"}`,
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("customerId"),
      }),
    },
    {
      title: "Cake Type",
      dataIndex: "cakeType",
      key: "cakeType",
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("cakeType"),
      }),
    },
    {
      title: "Flavor",
      dataIndex: "flavor",
      key: "flavor",
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("flavor"),
      }),
    },
    {
      title: "Size",
      dataIndex: "size",
      key: "size",
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("size"),
      }),
    },
    {
      title: "Theme",
      dataIndex: "theme",
      key: "theme",
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("theme"),
      }),
    },
    {
      title: "Custom Image",
      dataIndex: "customImageUrl",
      key: "customImageUrl",
      render: (imageUrl) =>
        imageUrl ? (
          <Button
            type="link"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewImage(imageUrl)}
          />
        ) : (
          "-"
        ),
    },
    {
      title: "Event Date",
      dataIndex: "eventDate",
      key: "eventDate",
      render: (date) => new Date(date).toLocaleDateString(),
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("eventDate"),
      }),
    },
    {
      title: "Status",
      dataIndex: "orderStatus",
      key: "orderStatus",
      render: (status) => (
        <span
          style={{
            padding: "4px 8px",
            borderRadius: "12px",
            fontSize: "12px",
            fontWeight: "bold",
            color: "#fff",
            backgroundColor:
              status === "Pending"
                ? "#f0ad4e"
                : status === "Confirmed"
                ? "#5cb85c"
                : status === "In Progress"
                ? "#337ab7"
                : status === "Out for Delivery"
                ? "#d9534f"
                : status === "Delivered"
                ? "#5bc0de"
                : "#6c757d",
          }}
        >
          {status}
        </span>
      ),
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("orderStatus"),
      }),
    },
    {
      title: "Delivery Method",
      dataIndex: "deliveryMethod",
      key: "deliveryMethod",
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("deliveryMethod"),
      }),
    },
    {
      title: "Total Price",
      dataIndex: "totalPrice",
      key: "totalPrice",
      render: (price) => `₹${price}`,
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("totalPrice"),
      }),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
      sorter: true,
      sortDirections: ["ascend", "descend"],
      onHeaderCell: () => ({
        onClick: () => handleSort("createdAt"),
      }),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => {
              setSelectedOrder(record);
              form.setFieldsValue({ orderStatus: record.orderStatus });
              setIsUpdateModalOpen(true);
            }}
          >
            Update Status
          </Button>
          <Popconfirm
            title="Are you sure you want to delete this order?"
            onConfirm={() => handleDeleteOrder(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="danger" icon={<DeleteOutlined />} size="small">
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {contextHolder}
      <div
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>Order Management</h2>
        <Space>
          <Input
            placeholder="Search by customer, cake, flavor, theme..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
          />
          <Button
            type="default"
            icon={<DownloadOutlined />}
            onClick={handleExportToPDF}
          >
            Export PDF
          </Button>
        </Space>
      </div>

      <Table
        dataSource={filteredAndSortedOrders}
        columns={columns}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
        scroll={{ x: "max-content" }}
      />

      {/* Update Order Status Modal */}
      <Modal
        title="Update Order Status"
        open={isUpdateModalOpen}
        onCancel={() => {
          setIsUpdateModalOpen(false);
          setSelectedOrder(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        okText="Update"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) =>
            handleUpdateStatus(selectedOrder._id, values.orderStatus)
          }
        >
          <Form.Item
            name="orderStatus"
            label="New Status"
            rules={[{ required: true, message: "Please select a status" }]}
          >
            <Select placeholder="Select status" options={orderStatusOptions} />
          </Form.Item>
          <p>
            <strong>Current Status:</strong> {selectedOrder?.orderStatus}
          </p>
          <p>
            <strong>Customer:</strong> {selectedOrder?.customerId?.firstName}{" "}
            {selectedOrder?.customerId?.lastName}
          </p>
          <p>
            <strong>Cake:</strong> {selectedOrder?.cakeType} (
            {selectedOrder?.flavor})
          </p>
          <p>
            <strong>Total:</strong> ₹{selectedOrder?.totalPrice}
          </p>
        </Form>
      </Modal>

      {/* Image Preview Modal */}
      <Modal
        title="Custom Image"
        open={isImageModalOpen}
        onCancel={() => {
          setIsImageModalOpen(false);
          setSelectedImageUrl("");
        }}
        footer={null}
        width={600}
        centered
      >
        <div style={{ textAlign: "center" }}>
          <img
            src={selectedImageUrl}
            alt="Custom cake design"
            style={{
              maxWidth: "100%",
              maxHeight: "400px",
              objectFit: "contain",
            }}
            onError={(e) => {
              e.target.src =
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f0f0f0'/%3E%3Ctext x='50' y='50' text-anchor='middle' dy='0.35em' font-family='Arial, sans-serif' font-size='12' fill='%23999'%3EImage not found%3C/text%3E%3C/svg%3E";
            }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default OrderManagement;
