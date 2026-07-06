import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  CssBaseline,
  createTheme,
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  Grid,
  IconButton,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  InputAdornment,
} from '@mui/material';
import {
  FastFood,
  DirectionsCar,
  Home,
  Movie,
  ShoppingCart,
  Delete,
  Add,
  AttachMoney,
  Category,
  Description,
  DateRange,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';

interface Expense {
  _id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
}

const categories = [
  { name: 'Food', icon: <FastFood />, color: '#FF5252' },
  { name: 'Transportation', icon: <DirectionsCar />, color: '#448AFF' },
  { name: 'Housing', icon: <Home />, color: '#66BB6A' },
  { name: 'Entertainment', icon: <Movie />, color: '#FFC107' },
  { name: 'Shopping', icon: <ShoppingCart />, color: '#AB47BC' },
];

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2196F3',
    },
    secondary: {
      main: '#FF4081',
    },
    background: {
      default: '#F5F5F5',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const StyledCard = styled(Card)(({ theme }) => ({
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[4],
  },
}));

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, [selectedMonth]);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/expenses?month=${selectedMonth}`);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/expenses', {
        description,
        amount: parseFloat(amount),
        category,
        date: new Date().toISOString(),
      });
      setDescription('');
      setAmount('');
      setCategory('');
      setOpenDialog(false);
      fetchExpenses();
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`http://localhost:5000/api/expenses/${id}`);
      fetchExpenses();
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const calculateTotal = () => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2);
  };

  const calculateCategoryTotal = (categoryName: string) => {
    return expenses
      .filter((expense) => expense.category === categoryName)
      .reduce((sum, expense) => sum + expense.amount, 0)
      .toFixed(2);
  };

  const getCategoryIcon = (categoryName: string) => {
    const category = categories.find((c) => c.name === categoryName);
    return category?.icon || <Category />;
  };

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find((c) => c.name === categoryName);
    return category?.color || '#757575';
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 600, color: theme.palette.primary.main }}>
            Monthly Expense Tracker
          </Typography>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <DateRange sx={{ mr: 1 }} />
                <TextField
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  fullWidth
                  label="Select Month"
                />
              </Box>
              <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.main', color: 'white', borderRadius: 1 }}>
                <Typography variant="h6">Total Expenses</Typography>
                <Typography variant="h4">${calculateTotal()}</Typography>
              </Box>
            </Paper>

            <Button
              variant="contained"
              startIcon={<Add />}
              fullWidth
              size="large"
              onClick={() => setOpenDialog(true)}
              sx={{ mb: 3 }}
            >
              Add New Expense
            </Button>

            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Category Breakdown
              </Typography>
              {categories.map((cat) => (
                <Box key={cat.name} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Box sx={{ color: cat.color, mr: 1 }}>{cat.icon}</Box>
                    <Typography>{cat.name}</Typography>
                    <Typography sx={{ ml: 'auto', fontWeight: 'bold' }}>
                      ${calculateCategoryTotal(cat.name)}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Paper>
          </Grid>

          <Grid item xs={12} md={8}>
            <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
              Recent Expenses
            </Typography>
            <Grid container spacing={2}>
              {expenses.map((expense) => (
                <Grid item xs={12} key={expense._id}>
                  <StyledCard>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box
                            sx={{
                              bgcolor: getCategoryColor(expense.category),
                              color: 'white',
                              p: 1,
                              borderRadius: '50%',
                              mr: 2,
                            }}
                          >
                            {getCategoryIcon(expense.category)}
                          </Box>
                          <Box>
                            <Typography variant="h6">{expense.description}</Typography>
                            <Chip
                              label={expense.category}
                              size="small"
                              sx={{ bgcolor: getCategoryColor(expense.category), color: 'white' }}
                            />
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography variant="h6" sx={{ mr: 2, color: 'primary.main' }}>
                            ${expense.amount.toFixed(2)}
                          </Typography>
                          <IconButton
                            onClick={() => handleDelete(expense._id)}
                            size="small"
                            sx={{ color: 'error.main' }}
                          >
                            <Delete />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </StyledCard>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add New Expense</DialogTitle>
          <form onSubmit={handleSubmit}>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Description />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoney />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required>
                    <InputLabel>Category</InputLabel>
                    <Select value={category} onChange={(e) => setCategory(e.target.value as string)} label="Category">
                      {categories.map((cat) => (
                        <MenuItem key={cat.name} value={cat.name}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Box sx={{ color: cat.color, mr: 1 }}>{cat.icon}</Box>
                            {cat.name}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
              <Button type="submit" variant="contained">
                Add Expense
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Container>
    </ThemeProvider>
  );
}

export default App; 