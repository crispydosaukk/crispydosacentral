import React, { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  InputAdornment,
  Divider,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

const initialOrders = [
  {
    id: "CD-9821",
    customer: {
      name: "Amit Patel",
      email: "amit.patel@example.com",
      phone: "+44 7911 123456"
    },
    date: "2026-05-23T13:45:00Z",
    items: [
      { name: "Crispy Masala Dosa", quantity: 2, price: 8.50 },
      { name: "Medu Vada (2 Pcs)", quantity: 1, price: 4.99 },
      { name: "Madras Filter Coffee", quantity: 2, price: 2.99 }
    ],
    subtotal: 24.98,
    tax: 4.99,
    discount: 0,
    total: 29.97,
    paymentMethod: "Card",
    deliveryType: "Dine-in",
    status: "Completed",
    notes: "Extra sambar and coconut chutney please."
  },
  {
    id: "CD-9820",
    customer: {
      name: "Sarah Jenkins",
      email: "sarah.j@example.com",
      phone: "+44 7911 654321"
    },
    date: "2026-05-23T12:15:00Z",
    items: [
      { name: "Paneer Butter Masala", quantity: 1, price: 10.99 },
      { name: "Garlic Naan", quantity: 2, price: 3.50 },
      { name: "Mango Lassi", quantity: 2, price: 3.99 }
    ],
    subtotal: 25.97,
    tax: 5.19,
    discount: 2.00,
    total: 29.16,
    paymentMethod: "UPI / QR",
    deliveryType: "Takeaway",
    status: "Completed",
    notes: "Make it medium spicy."
  },
  {
    id: "CD-9819",
    customer: {
      name: "Rajesh Kumar",
      email: "rajesh.k@example.com",
      phone: "+44 7911 987654"
    },
    date: "2026-05-22T19:30:00Z",
    items: [
      { name: "Mysore Masala Dosa", quantity: 1, price: 9.50 },
      { name: "Idli (3 Pcs)", quantity: 1, price: 5.50 },
      { name: "Filter Coffee", quantity: 1, price: 2.99 }
    ],
    subtotal: 17.99,
    tax: 3.60,
    discount: 0,
    total: 21.59,
    paymentMethod: "Cash",
    deliveryType: "Delivery",
    status: "Completed",
    notes: ""
  },
  {
    id: "CD-9818",
    customer: {
      name: "Emily Watson",
      email: "emily.watson@example.com",
      phone: "+44 7911 112233"
    },
    date: "2026-05-22T18:00:00Z",
    items: [
      { name: "Paper Roast Dosa", quantity: 1, price: 7.99 },
      { name: "Sambhar Rice", quantity: 1, price: 6.99 }
    ],
    subtotal: 14.98,
    tax: 3.00,
    discount: 1.50,
    total: 16.48,
    paymentMethod: "Card",
    deliveryType: "Takeaway",
    status: "Cancelled",
    notes: "Order cancelled by customer before preparation."
  },
  {
    id: "CD-9817",
    customer: {
      name: "Vikram Singh",
      email: "vikram.s@example.com",
      phone: "+44 7911 445566"
    },
    date: "2026-05-22T14:10:00Z",
    items: [
      { name: "Onion Rava Masala Dosa", quantity: 2, price: 9.99 },
      { name: "Medu Vada (2 Pcs)", quantity: 2, price: 4.99 },
      { name: "Mango Lassi", quantity: 4, price: 3.99 }
    ],
    subtotal: 45.92,
    tax: 9.18,
    discount: 5.00,
    total: 50.10,
    paymentMethod: "Card",
    deliveryType: "Dine-in",
    status: "Completed",
    notes: "Table 4."
  },
  {
    id: "CD-9816",
    customer: {
      name: "Priya Sharma",
      email: "priya.sharma@example.com",
      phone: "+44 7911 778899"
    },
    date: "2026-05-21T20:45:00Z",
    items: [
      { name: "Chilli Paneer Dry", quantity: 1, price: 8.99 },
      { name: "Vegetable Biryani", quantity: 1, price: 9.99 },
      { name: "Raitha", quantity: 1, price: 1.99 }
    ],
    subtotal: 20.97,
    tax: 4.19,
    discount: 0,
    total: 25.16,
    paymentMethod: "UPI / QR",
    deliveryType: "Delivery",
    status: "Refunded",
    notes: "Delivery delayed, refund processed."
  }
];

const OrderHistory = () => {
  const [orders, setOrders] = useState(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deliveryFilter, setDeliveryFilter] = useState("All");

  const handleRefresh = () => {
    // Reset inputs and reload dummy data
    setSearchTerm("");
    setStatusFilter("All");
    setDeliveryFilter("All");
    setOrders(initialOrders);
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setOpenDetailDialog(true);
  };

  const handleCloseDetails = () => {
    setOpenDetailDialog(false);
    setSelectedOrder(null);
  };

  // Filter orders based on search and filters
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.phone.includes(searchTerm);

    const matchesStatus = statusFilter === "All" || order.status === statusFilter;
    const matchesDelivery = deliveryFilter === "All" || order.deliveryType === deliveryFilter;

    return matchesSearch && matchesStatus && matchesDelivery;
  });

  // Calculate statistics
  const completedOrders = orders.filter(o => o.status === "Completed");
  const totalSales = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const averageOrder = completedOrders.length > 0 ? (totalSales / completedOrders.length) : 0;
  const cancellationRate = (orders.filter(o => o.status === "Cancelled").length / orders.length) * 100;

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "success";
      case "Cancelled":
        return "error";
      case "Refunded":
        return "warning";
      default:
        return "default";
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Title section */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="800" color="primary.dark">
            Order History
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View, track, and manage past customer orders and performance metrics
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          Refresh Data
        </Button>
      </Box>

      {/* Analytics Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: "linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)",
              color: "white",
              boxShadow: "0 4px 20px rgba(46, 125, 50, 0.15)",
              borderRadius: "16px",
            }}
          >
            <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8 }} fontWeight="500">
                  Total Orders
                </Typography>
                <Typography variant="h3" fontWeight="800" sx={{ mt: 1 }}>
                  {orders.length}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.15)" }}>
                <ShoppingBagIcon fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: "linear-gradient(135deg, #1565C0 0%, #1976D2 100%)",
              color: "white",
              boxShadow: "0 4px 20px rgba(21, 101, 192, 0.15)",
              borderRadius: "16px",
            }}
          >
            <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8 }} fontWeight="500">
                  Total Sales
                </Typography>
                <Typography variant="h3" fontWeight="800" sx={{ mt: 1 }}>
                  £{totalSales.toFixed(2)}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.15)" }}>
                <TrendingUpIcon fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: "linear-gradient(135deg, #FF6F00 0%, #FF8F00 100%)",
              color: "white",
              boxShadow: "0 4px 20px rgba(255, 111, 0, 0.15)",
              borderRadius: "16px",
            }}
          >
            <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8 }} fontWeight="500">
                  Avg. Order Value
                </Typography>
                <Typography variant="h3" fontWeight="800" sx={{ mt: 1 }}>
                  £{averageOrder.toFixed(2)}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.15)" }}>
                <AttachMoneyIcon fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              background: "linear-gradient(135deg, #C62828 0%, #E53935 100%)",
              color: "white",
              boxShadow: "0 4px 20px rgba(198, 40, 40, 0.15)",
              borderRadius: "16px",
            }}
          >
            <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="body2" sx={{ opacity: 0.8 }} fontWeight="500">
                  Cancellation Rate
                </Typography>
                <Typography variant="h3" fontWeight="800" sx={{ mt: 1 }}>
                  {cancellationRate.toFixed(1)}%
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.15)" }}>
                <CancelIcon fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Table section */}
      <Paper elevation={3} sx={{ p: 4, borderRadius: "16px" }}>
        {/* Search and filter controls */}
        <Grid container spacing={2} alignItems="center" mb={4}>
          <Grid item xs={12} md={5}>
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Search by Order ID, Customer name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
                <MenuItem value="Refunded">Refunded</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="delivery-filter-label">Delivery Type</InputLabel>
              <Select
                labelId="delivery-filter-label"
                value={deliveryFilter}
                label="Delivery Type"
                onChange={(e) => setDeliveryFilter(e.target.value)}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="Dine-in">Dine-in</MenuItem>
                <MenuItem value="Takeaway">Takeaway</MenuItem>
                <MenuItem value="Delivery">Delivery</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Table representation */}
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead sx={{ bgcolor: "rgba(46, 125, 50, 0.05)" }}>
              <TableRow>
                <TableCell><Typography fontWeight="bold">Order ID</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Customer</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Date & Time</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Delivery Type</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Payment</Typography></TableCell>
                <TableCell align="right"><Typography fontWeight="bold">Total Amount</Typography></TableCell>
                <TableCell><Typography fontWeight="bold">Status</Typography></TableCell>
                <TableCell align="center"><Typography fontWeight="bold">Actions</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <TableRow key={order.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    <TableCell>
                      <Typography fontWeight="bold" color="primary.main">
                        {order.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography fontWeight="500">{order.customer.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {order.customer.phone}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{formatDate(order.date)}</TableCell>
                    <TableCell>
                      <Chip
                        label={order.deliveryType}
                        size="small"
                        variant="outlined"
                        color={order.deliveryType === "Delivery" ? "secondary" : "default"}
                      />
                    </TableCell>
                    <TableCell>{order.paymentMethod}</TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="600">
                        £{order.total.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={order.status}
                        color={getStatusColor(order.status)}
                        size="small"
                        sx={{ fontWeight: "600", textTransform: "uppercase" }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" justifyContent="center" gap={1}>
                        <Tooltip title="View Details">
                          <IconButton
                            color="primary"
                            onClick={() => handleViewDetails(order)}
                            size="small"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Download Receipt (Visual)">
                          <IconButton
                            color="secondary"
                            onClick={() => alert(`Receipt downloaded for order ${order.id} (Dummy)`)}
                            size="small"
                          >
                            <FileDownloadIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Box py={3}>
                      <Typography variant="body1" color="text.secondary">
                        No orders match the selected filters or search terms.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Details Dialog */}
      <Dialog
        open={openDetailDialog}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "16px" }
        }}
      >
        {selectedOrder && (
          <>
            <DialogTitle sx={{ m: 0, p: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="h5" fontWeight="bold">
                Order details: {selectedOrder.id}
              </Typography>
              <Chip
                label={selectedOrder.status}
                color={getStatusColor(selectedOrder.status)}
                sx={{ fontWeight: "bold" }}
              />
            </DialogTitle>
            <DialogContent dividers sx={{ p: 3 }}>
              {/* Customer Info */}
              <Box mb={3}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  CUSTOMER DETAILS
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {selectedOrder.customer.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Email: {selectedOrder.customer.email}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Phone: {selectedOrder.customer.phone}
                </Typography>
              </Box>

              <Grid container spacing={2} mb={3}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    ORDER TYPE
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {selectedOrder.deliveryType}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    PAYMENT METHOD
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {selectedOrder.paymentMethod}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    DATE & TIME
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {formatDate(selectedOrder.date)}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Items List */}
              <Box mb={3}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  ORDERED ITEMS
                </Typography>
                {selectedOrder.items.map((item, index) => (
                  <Box
                    key={index}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    py={1}
                  >
                    <Box>
                      <Typography variant="body1" fontWeight="500">
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Qty: {item.quantity} × £{item.price.toFixed(2)}
                      </Typography>
                    </Box>
                    <Typography fontWeight="500">
                      £{(item.quantity * item.price).toFixed(2)}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Pricing breakdown */}
              <Box sx={{ bgcolor: "grey.50", p: 2, borderRadius: "8px" }}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                  <Typography variant="body2">£{selectedOrder.subtotal.toFixed(2)}</Typography>
                </Box>
                {selectedOrder.discount > 0 && (
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2" color="error">Discount</Typography>
                    <Typography variant="body2" color="error">-£{selectedOrder.discount.toFixed(2)}</Typography>
                  </Box>
                )}
                <Box display="flex" justifyContent="space-between" mb={1.5}>
                  <Typography variant="body2" color="text.secondary">VAT / Tax</Typography>
                  <Typography variant="body2">£{selectedOrder.tax.toFixed(2)}</Typography>
                </Box>
                <Divider sx={{ mb: 1.5 }} />
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body1" fontWeight="bold">Total Amount</Typography>
                  <Typography variant="body1" fontWeight="bold" color="primary.main">
                    £{selectedOrder.total.toFixed(2)}
                  </Typography>
                </Box>
              </Box>

              {/* Notes */}
              {selectedOrder.notes && (
                <Box mt={3}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    NOTES & SPECIAL REQUESTS
                  </Typography>
                  <Typography variant="body2" sx={{ bgcolor: "warning.50", p: 1.5, borderRadius: "8px", borderLeft: "4px solid orange" }}>
                    {selectedOrder.notes}
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
              <Button onClick={handleCloseDetails} variant="outlined">
                Close
              </Button>
              <Button
                onClick={() => alert(`Receipt downloaded for ${selectedOrder.id} (Dummy)`)}
                variant="contained"
                startIcon={<FileDownloadIcon />}
              >
                Print Receipt
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default OrderHistory;
