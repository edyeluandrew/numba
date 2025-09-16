// NUMBA/backend/seed/seedMenu.js
const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const QRCode = require('qrcode');
require('dotenv').config();

// Numba Hotel Kabale Menu Data
const numbaMenuItems = [
  // ===== BREAKFAST =====
  {
    name: "Numba Full Breakfast",
    description: "Bacon, Eggs of choice, grilled tomato, grilled mushrooms, potatoes, baked beans, two sausages (Beef or Chicken) and toast. Includes a glass of juice and a small fruit bowl",
    price: 45000,
    category: "Breakfast",
    subcategory: "Full Breakfast"
  },
  {
    name: "Lake Bunyonyi Breakfast",
    description: "2 Sausages (Beef or Chicken) toasts, eggs of choice, grilled tomatoes, chapatti and grilled mushrooms",
    price: 30000,
    category: "Breakfast",
    subcategory: "Breakfast"
  },
  {
    name: "Yoghurt Parfait",
    description: "Layered with plain yogurt, fruits and Muesli",
    price: 25000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },
  {
    name: "Belgium Waffles",
    description: "Belgium Waffles",
    price: 30000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },
  {
    name: "Nutella Waffles",
    description: "Nutella Waffles",
    price: 35000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },
  {
    name: "Waffles or Pancakes and fruits",
    description: "Two Waffles OR Three pancakes served with a portion of fruits",
    price: 30000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },
  {
    name: "Crepe filled with Fruit salad",
    description: "Crepe filled with Fruit salad",
    price: 25000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },
  {
    name: "Poached egg & Avocado",
    description: "Two poached eggs served on toast and avocado",
    price: 30000,
    category: "Breakfast",
    subcategory: "Breakfast"
  },
  {
    name: "Traditional Rolex",
    description: "Fried eggs, Tomato and onion rolled in Chapatti",
    price: 17000,
    category: "Breakfast",
    subcategory: "Breakfast"
  },
  {
    name: "Chicken Sausage Rolex",
    description: "Traditional Rolex with sliced chicken sausage",
    price: 20000,
    category: "Breakfast",
    subcategory: "Breakfast"
  },
  {
    name: "Beef Sausage Rolex",
    description: "Traditional Rolex with sliced beef sausage",
    price: 20000,
    category: "Breakfast",
    subcategory: "Breakfast"
  },
  {
    name: "Fruit Platter or Fruit Salad",
    description: "Seasonal Variety Fruits",
    price: 20000,
    category: "Breakfast",
    subcategory: "Sweet Tooth"
  },

  // ===== SIDES =====
  {
    name: "Pair of sausages",
    description: "2 Sausages (Beef or Chicken)",
    price: 12000,
    category: "Sides"
  },
  {
    name: "Plate of Chips",
    description: "Side order of chips",
    price: 12000,
    category: "Sides"
  },
  {
    name: "Springrolls",
    description: "Spring rolls",
    price: 10000,
    category: "Sides"
  },
  {
    name: "Samosas",
    description: "Samosas",
    price: 8000,
    category: "Sides"
  },
  {
    name: "Toast",
    description: "Toast",
    price: 20000,
    category: "Sides"
  },

  // ===== SALADS =====
  {
    name: "Numba Greek Garden Salad",
    description: "Lettuce, Tomatoes, Onions, Cucumber, Olives, Peppers and Avocado",
    price: 20000,
    category: "Salads"
  },
  {
    name: "Caesar Salad",
    description: "Lettuce, Parmesan Cheese, Croutons, Chicken fillet and Egg",
    price: 30000,
    category: "Salads"
  },
  {
    name: "Chicken Salad",
    description: "Chicken Fillet Cubes, Lettuce, Tomatoes, Cucumber, Onions, Avocado and Peppers",
    price: 20000,
    category: "Salads"
  },
  {
    name: "Kacumbari Salad",
    description: "Traditional great lakes salad made with Fresh Tomatoes, onions and cucumber",
    price: 15000,
    category: "Salads"
  },

  // ===== SOUPS =====
  {
    name: "Cream of Tomato",
    description: "Homemade Tomato soup served with a bread roll",
    price: 18000,
    category: "Soups"
  },
  {
    name: "Clear / Cream of Chicken",
    description: "Homemade Chicken soup served with a bread roll",
    price: 18000,
    category: "Soups"
  },
  {
    name: "Cream / Clear Mushrooms soup",
    description: "Homemade Mushrooms soup served with a bread roll",
    price: 15000,
    category: "Soups"
  },
  {
    name: "Clear Minestrone Soup",
    description: "Homemade clear minestrone soup served with a bread roll",
    price: 15000,
    category: "Soups"
  },

  // ===== PIZZA =====
  {
    name: "Margherita",
    description: "Traditional Pizza Base with a tomato base, Mozzarella and Oregano",
    price: 30000,
    category: "Pizza"
  },
  {
    name: "Hawaiian",
    description: "Ham and Pineapple",
    price: 30000,
    category: "Pizza"
  },
  {
    name: "Vegetarian / Funghi",
    description: "Assorted Vegetables",
    price: 35000,
    category: "Pizza"
  },
  {
    name: "Chicken",
    description: "Chicken Pizza",
    price: 28000,
    category: "Pizza"
  },
  {
    name: "Chicken and Peppers",
    description: "Chicken and Peppers",
    price: 25000,
    category: "Pizza"
  },

  // ===== ITALIAN CORNER =====
  {
    name: "Spaghetti Bolognese",
    description: "Spaghetti Bolognese",
    price: 28000,
    category: "Italian Corner"
  },
  {
    name: "Pomodoro",
    description: "Pomodoro",
    price: 25000,
    category: "Italian Corner"
  },
  {
    name: "Carbonara",
    description: "Carbonara",
    price: 30000,
    category: "Italian Corner"
  },
  {
    name: "Pasta Primavera",
    description: "Pasta Primavera",
    price: 25000,
    category: "Italian Corner"
  },
  {
    name: "Garlic Focaccia n Cheese",
    description: "Garlic Focaccia n Cheese",
    price: 25000,
    category: "Italian Corner"
  },

  // ===== MAINS =====
  {
    name: "Pork Ribs",
    description: "Succulent Pork ribs with a choice of rice, parsley potatoes, mash or crispy chips. Served with seasonal vegetables",
    price: 32000,
    category: "Mains"
  },
  {
    name: "Goat or Pork Muchomo",
    description: "Traditional muchomo served with a choice of rice, parsley potatoes, mash or crispy chips. served with seasonal vegetable",
    price: 35000,
    category: "Mains"
  },
  {
    name: "Lemon and Herb Chicken Fillet",
    description: "Lemon and herb chicken fillet with a choice of rice, parsley potatoes, mash or crispy chips served with seasonal vegetables",
    price: 35000,
    category: "Mains"
  },
  {
    name: "1/4 Grilled Chicken and Chips",
    description: "1/4 grilled chicken served with crispy chips and a side salad served with seasonal vegetables",
    price: 30000,
    category: "Mains"
  },
  {
    name: "Beef Steak and pepper sauce",
    description: "180gr grilled beef fillet with a choice of rice, parsley potatoes, mash or crispy chips. Served with seasonal vegetables and pepper sauce",
    price: 35000,
    category: "Mains"
  },
  {
    name: "Pan seared tilapia Fish fillet",
    description: "Pan seared tilapia fillet with a choice of rice, parsley potatoes, mash or crispy chips served with seasonal vegetables",
    price: 35000,
    category: "Mains"
  },
  {
    name: "Vegetable Curry",
    description: "Seasonal vegetables with a masala curry sauce with a choice of rice, parsley potatoes, mash or crispy chips and Chapatti",
    price: 30000,
    category: "Mains"
  },
  {
    name: "Butter Chicken",
    description: "Cubed chicken fillet in a homemade butter curry sauce with a choice of rice, parsley potatoes, mash or crispy chips",
    price: 32000,
    category: "Mains"
  },
  {
    name: "Chicken Bruno",
    description: "Chicken fillet with bacon served with seasonal vegetables and with a choice of rice, parsley potatoes, mash or crispy chips",
    price: 30000,
    category: "Mains"
  },

  // ===== BURGERS =====
  {
    name: "Grilled Chicken Burger",
    description: "All burgers served with a portion of chips, side salad",
    price: 30000,
    category: "Burgers"
  },
  {
    name: "Vegetarian Burger",
    description: "All burgers served with a portion of chips, side salad",
    price: 30000,
    category: "Burgers"
  },
  {
    name: "Beef and Cheese Burger",
    description: "All burgers served with a portion of chips, side salad",
    price: 30000,
    category: "Burgers"
  },
  {
    name: "Numba Deluxe Burger",
    description: "All burgers served with a portion of chips, side salad",
    price: 35000,
    category: "Burgers"
  },

  // ===== TOASTED SANDWICHES =====
  {
    name: "Ham and Cheese",
    description: "All Sandwiches are served with portion of crispy side salad. Choice of white or brown bread",
    price: 30000,
    category: "Toasted Sandwiches"
  },
  {
    name: "Chicken Deluxe sandwich",
    description: "All Sandwiches are served with portion of crispy side salad. Choice of white or brown bread",
    price: 30000,
    category: "Toasted Sandwiches"
  },
  {
    name: "Tuna and Mayonnaise",
    description: "All Sandwiches are served with portion of crispy side salad. Choice of white or brown bread",
    price: 35000,
    category: "Toasted Sandwiches"
  },
  {
    name: "Numba Deluxe",
    description: "All Sandwiches are served with portion of crispy side salad. Choice of white or brown bread",
    price: 25000,
    category: "Toasted Sandwiches"
  },
  {
    name: "Vegetarian Deluxe",
    description: "All Sandwiches are served with portion of crispy side salad. Choice of white or brown bread",
    price: 25000,
    category: "Toasted Sandwiches"
  },

  // ===== SNACKS =====
  {
    name: "Samosas (Pair)",
    description: "Chicken, Beef or Vegetables",
    price: 8000,
    category: "Snacks"
  },
  {
    name: "Spring rolls",
    description: "Chicken or Vegetables",
    price: 10000,
    category: "Snacks"
  },
  {
    name: "Sausages (Pair)",
    description: "Beef, Chicken or Pork",
    price: 12000,
    category: "Snacks"
  },
  {
    name: "Side order of chips",
    description: "Side order of chips",
    price: 10000,
    category: "Snacks"
  },

  // ===== DESSERTS =====
  {
    name: "Cake of the Day",
    description: "Cake of the Day",
    price: 30000,
    category: "Desserts"
  },
  {
    name: "3 Scoop Ice-cream bowl",
    description: "3 Scoop Ice-cream bowl",
    price: 18000,
    category: "Desserts"
  },
  {
    name: "Chocolate Brownie",
    description: "Chocolate Brownie",
    price: 18000,
    category: "Desserts"
  },
  {
    name: "Fruit Salad or Platter",
    description: "Fruit Salad or Platter",
    price: 15000,
    category: "Desserts"
  },

  // ===== BAR =====
  {
    name: "Johnny Walker Red Label",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Whiskey"
  },
  {
    name: "Johnny Walker Black Label",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Whiskey"
  },
  {
    name: "Johnny Walker Gold",
    description: "Tot",
    price: 15000,
    category: "Bar",
    subcategory: "Whiskey"
  },
  {
    name: "Johnny Walker Double Black",
    description: "Tot",
    price: 15000,
    category: "Bar",
    subcategory: "Whiskey"
  },
  {
    name: "Glenfiddich 12 YRS",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Single Malt Whiskey"
  },
  {
    name: "Glenfiddich 15 YRS",
    description: "Tot",
    price: 25000,
    category: "Bar",
    subcategory: "Single Malt Whiskey"
  },
  {
    name: "Singleton 15 YRS",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Single Malt Whiskey"
  },
  {
    name: "Glenmorangie 10 YRS",
    description: "Tot",
    price: 25000,
    category: "Bar",
    subcategory: "Single Malt Whiskey"
  },
  {
    name: "Glenlivet 15 YRS",
    description: "Tot",
    price: 25000,
    category: "Bar",
    subcategory: "Single Malt Whiskey"
  },
  {
    name: "Bacardi Gold",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Rum"
  },
  {
    name: "Bacardi White",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Rum"
  },
  {
    name: "Captain Morgan",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Rum"
  },
  {
    name: "Havanna Club",
    description: "Tot",
    price: 15000,
    category: "Bar",
    subcategory: "Rum"
  },
  {
    name: "Ciroc",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Vodka"
  },
  {
    name: "Smirnoff",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Vodka"
  },
  {
    name: "Bombay Sapphire",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Gin"
  },
  {
    name: "Tanqueray No 10",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Gin"
  },
  {
    name: "Uganda Waragi",
    description: "Tot",
    price: 5000,
    category: "Bar",
    subcategory: "Gin"
  },
  {
    name: "Khalua",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Liquors"
  },
  {
    name: "Baileys",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Liquors"
  },
  {
    name: "Zappa Sambuca",
    description: "Tot",
    price: 10000,
    category: "Bar",
    subcategory: "Liquors"
  },
  {
    name: "Amarula",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Liquors"
  },
  {
    name: "Martini Rosso",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Vermouth"
  },
  {
    name: "Martini Bianco",
    description: "Tot",
    price: 7000,
    category: "Bar",
    subcategory: "Vermouth"
  },
  {
    name: "Red Wine Dry",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Wine"
  },
  {
    name: "Red Wine Sweet",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Wine"
  },
  {
    name: "White Wine Dry",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Wine"
  },
  {
    name: "White Wine Sweet",
    description: "Tot",
    price: 20000,
    category: "Bar",
    subcategory: "Wine"
  },
  {
    name: "Heineken",
    description: "Import Beer",
    price: 12000,
    category: "Bar",
    subcategory: "Import Beers"
  },
  {
    name: "Smirnoff Ice",
    description: "Import Beer",
    price: 12000,
    category: "Bar",
    subcategory: "Import Beers"
  },
  {
    name: "Savanna",
    description: "Import Beer",
    price: 12000,
    category: "Bar",
    subcategory: "Import Beers"
  },
  {
    name: "Nile Special",
    description: "Local Beer",
    price: 8000,
    category: "Bar",
    subcategory: "Local Beers"
  },
  {
    name: "Club Pilsner",
    description: "Local Beer",
    price: 8000,
    category: "Bar",
    subcategory: "Local Beers"
  },
  {
    name: "Tusker",
    description: "Local Beer",
    price: 8000,
    category: "Bar",
    subcategory: "Local Beers"
  },
  {
    name: "Guinness",
    description: "Local Beer",
    price: 8000,
    category: "Bar",
    subcategory: "Local Beers"
  },
  {
    name: "Bell",
    description: "Local Beer",
    price: 8000,
    category: "Bar",
    subcategory: "Local Beers"
  },
  {
    name: "Coke",
    description: "Soda",
    price: 5000,
    category: "Bar",
    subcategory: "Sodas"
  },
  {
    name: "Fanta",
    description: "Soda",
    price: 5000,
    category: "Bar",
    subcategory: "Sodas"
  },
  {
    name: "Sprite",
    description: "Soda",
    price: 5000,
    category: "Bar",
    subcategory: "Sodas"
  },
  {
    name: "Pepsi",
    description: "Soda",
    price: 5000,
    category: "Bar",
    subcategory: "Sodas"
  },
  {
    name: "Stoney",
    description: "Soda",
    price: 5000,
    category: "Bar",
    subcategory: "Sodas"
  },

  // ===== BARISTA MENU =====
  {
    name: "Espresso Single",
    description: "Single Espresso",
    price: 7000,
    category: "Barista"
  },
  {
    name: "Espresso Double",
    description: "Double Espresso",
    price: 10000,
    category: "Barista"
  },
  {
    name: "Americano Single",
    description: "Single Americano",
    price: 10000,
    category: "Barista"
  },
  {
    name: "Americano Double",
    description: "Double Americano",
    price: 12000,
    category: "Barista"
  },
  {
    name: "English Coffee Single",
    description: "Single English Coffee",
    price: 12000,
    category: "Barista"
  },
  {
    name: "English Coffee Double",
    description: "Double English Coffee",
    price: 15000,
    category: "Barista"
  },
  {
    name: "Mocha Single",
    description: "Single Mocha",
    price: 10000,
    category: "Barista"
  },
  {
    name: "Mocha Double",
    description: "Double Mocha",
    price: 15000,
    category: "Barista"
  },
  {
    name: "Cappuccino Single",
    description: "Single Cappuccino",
    price: 12000,
    category: "Barista"
  },
  {
    name: "Cappuccino Double",
    description: "Double Cappuccino",
    price: 15000,
    category: "Barista"
  },
  {
    name: "Hot Chocolate Single",
    description: "Single Hot Chocolate",
    price: 15000,
    category: "Barista"
  },
  {
    name: "Hot Chocolate Double",
    description: "Double Hot Chocolate",
    price: 15000,
    category: "Barista"
  },

  // ===== SMOOTHIES AND BLENDS =====
  {
    name: "Pineapple Smoothie",
    description: "Pineapple Smoothie",
    price: 20000,
    category: "Smoothies"
  },
  {
    name: "Passion Fruit Smoothie",
    description: "Passion Fruit Smoothie",
    price: 20000,
    category: "Smoothies"
  },
  {
    name: "Banana Smoothie",
    description: "Banana Smoothie",
    price: 20000,
    category: "Smoothies"
  },
  {
    name: "Tropical Smoothie",
    description: "Tropical Smoothie",
    price: 30000,
    category: "Smoothies"
  },
  {
    name: "Sun Burst Smoothie",
    description: "Sun Burst Smoothie",
    price: 25000,
    category: "Smoothies"
  },
  {
    name: "Avocado Supreme",
    description: "Avocado Supreme",
    price: 20000,
    category: "Smoothies"
  },

  // ===== ICE BLENDED =====
  {
    name: "Coco cold coffee",
    description: "Coco cold coffee",
    price: 20000,
    category: "Barista",
    subcategory: "Ice Blended"
  },
  {
    name: "Frosty Banana",
    description: "Frosty Banana",
    price: 20000,
    category: "Barista",
    subcategory: "Ice Blended"
  },
  {
    name: "Barista Frappe",
    description: "Barista Frappe",
    price: 20000,
    category: "Barista",
    subcategory: "Ice Blended"
  },
  {
    name: "Nutty Frappe",
    description: "Nutty Frappe",
    price: 25000,
    category: "Barista",
    subcategory: "Ice Blended"
  },
  {
    name: "Cappuccino Blended",
    description: "Cappuccino",
    price: 25000,
    category: "Barista",
    subcategory: "Ice Blended"
  },
  {
    name: "Corner Cooler",
    description: "Corner Cooler",
    price: 25000,
    category: "Barista",
    subcategory: "Ice Blended"
  },

  // ===== FRESH JUICES =====
  {
    name: "Mango Juice",
    description: "Fresh Mango Juice",
    price: 12000,
    category: "Fresh Juices"
  },
  {
    name: "Passion Fruit Juice",
    description: "Fresh Passion Fruit Juice",
    price: 12000,
    category: "Fresh Juices"
  },
  {
    name: "Pineapple Juice",
    description: "Fresh Pineapple Juice",
    price: 12000,
    category: "Fresh Juices"
  },
  {
    name: "Watermelon Juice",
    description: "Fresh Watermelon Juice",
    price: 12000,
    category: "Fresh Juices"
  },
  {
    name: "Tropical Juice",
    description: "Fresh Tropical Juice Mix",
    price: 15000,
    category: "Fresh Juices"
  },
  {
    name: "Healthy Boost Juice",
    description: "Healthy Boost Juice",
    price: 15000,
    category: "Fresh Juices"
  },
  {
    name: "Pineapple Mint Juice",
    description: "Pineapple Mint Juice",
    price: 14000,
    category: "Fresh Juices"
  },

  // ===== MILKSHAKES =====
  {
    name: "Strawberry Milkshake",
    description: "Strawberry Milkshake",
    price: 20000,
    category: "Milkshakes"
  },
  {
    name: "Chocolate Milkshake",
    description: "Chocolate Milkshake",
    price: 20000,
    category: "Milkshakes"
  },
  {
    name: "Vanilla Milkshake",
    description: "Vanilla Milkshake",
    price: 20000,
    category: "Milkshakes"
  },
  {
    name: "Coffee Milkshake",
    description: "Coffee Milkshake",
    price: 25000,
    category: "Milkshakes"
  },
  {
    name: "Oreo Milkshake",
    description: "Oreo Milkshake",
    price: 25000,
    category: "Milkshakes"
  },
  {
    name: "Caramel Milkshake",
    description: "Caramel Milkshake",
    price: 20000,
    category: "Milkshakes"
  },

  // ===== TEA =====
  {
    name: "Black Tea",
    description: "Black Tea",
    price: 8000,
    category: "Tea"
  },
  {
    name: "African Tea",
    description: "African Tea",
    price: 12000,
    category: "Tea"
  },
  {
    name: "Dawa Tea",
    description: "Dawa Tea",
    price: 15000,
    category: "Tea"
  },
  {
    name: "English Tea",
    description: "English Tea",
    price: 12000,
    category: "Tea"
  },
  {
    name: "Masala Tea",
    description: "Masala Tea",
    price: 15000,
    category: "Tea"
  },
  {
    name: "Chai Latte",
    description: "Chai Latte",
    price: 15000,
    category: "Tea"
  },
  {
    name: "Herbal Tea",
    description: "Herbal Tea",
    price: 15000,
    category: "Tea"
  },
  {
    name: "Green Tea",
    description: "Green Tea",
    price: 15000,
    category: "Tea"
  },
  {
    name: "Mint/Peppermint Tea",
    description: "Mint/Peppermint Tea",
    price: 15000,
    category: "Tea"
  },
  {
    name: "Lemon Tea",
    description: "Lemon Tea",
    price: 10000,
    category: "Tea"
  },

  // ===== NUMBA SHOW OFF =====
  {
    name: "Vanilla Vitality",
    description: "Vanilla Vitality",
    price: 25000,
    category: "Smoothies",
    subcategory: "Numba Show Off"
  },
  {
    name: "Numba Caramel Breeze",
    description: "Numba Caramel Breeze",
    price: 25000,
    category: "Smoothies",
    subcategory: "Numba Show Off"
  },
  {
    name: "Kabale Breeze",
    description: "Kabale Breeze",
    price: 25000,
    category: "Smoothies",
    subcategory: "Numba Show Off"
  },

  // ===== COCKTAILS =====
  {
    name: "Mojito",
    description: "Alcoholic Cocktail",
    price: 30000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Margarita",
    description: "Alcoholic Cocktail",
    price: 25000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Cosmopolitan",
    description: "Alcoholic Cocktail",
    price: 30000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Passion Mojito",
    description: "Alcoholic Cocktail",
    price: 35000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Aperol Spritz",
    description: "Alcoholic Cocktail",
    price: 45000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Pina Colada",
    description: "Alcoholic Cocktail",
    price: 25000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Long Island",
    description: "Alcoholic Cocktail",
    price: 15000,
    category: "Cocktails",
    subcategory: "Alcoholic"
  },
  {
    name: "Mint Lemonade",
    description: "Non-Alcoholic Cocktail",
    price: 20000,
    category: "Cocktails",
    subcategory: "Non-Alcoholic"
  },
  {
    name: "Wine Spritzer",
    description: "Non-Alcoholic Cocktail",
    price: 15000,
    category: "Cocktails",
    subcategory: "Non-Alcoholic"
  },
  {
    name: "Green Numba Connection",
    description: "Non-Alcoholic Cocktail",
    price: 18000,
    category: "Cocktails",
    subcategory: "Non-Alcoholic"
  }
];

// Generate QR code for table
const generateQRCode = async (tableNumber) => {
  try {
    const qrData = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/table/${tableNumber}`;
    const qrCode = await QRCode.toDataURL(qrData);
    return qrCode;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return null;
  }
};

// Create sample tables (1-25)
const createSampleTables = async () => {
  const tables = [];
  for (let i = 1; i <= 25; i++) {
    const qrCode = await generateQRCode(i);
    tables.push({
      tableNumber: i,
      capacity: Math.floor(Math.random() * 4) + 2, // 2-6 people
      location: i <= 15 ? 'indoor' : i <= 20 ? 'outdoor' : 'terrace',
      status: 'available',
      qrCode,
      isActive: true
    });
  }
  return tables;
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting Numba Hotel database seeding...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/numba-restaurant');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await MenuItem.deleteMany({});
    await Table.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Seed menu items
    await MenuItem.insertMany(numbaMenuItems);
    console.log('🍽️  Menu items seeded');

    // Seed tables
    const sampleTables = await createSampleTables();
    await Table.insertMany(sampleTables);
    console.log('🪑 Tables seeded');

    console.log('🎉 Numba Hotel database seeding completed successfully!');
    
    // Log summary
    const menuCount = await MenuItem.countDocuments();
    const tableCount = await Table.countDocuments();
    const categories = await MenuItem.distinct('category');
    
    console.log(`📊 Summary:`);
    console.log(`- Menu items: ${menuCount}`);
    console.log(`- Tables: ${tableCount}`);
    console.log(`- Categories: ${categories.length} (${categories.join(', ')})`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, numbaMenuItems };