const express = require("express");
const methodOverride = require("method-override");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = 3000;

// ==================== Categories ====================
const CATEGORIES = [
  { slug: "traveling", name: "Traveling", emoji: "✈️", color: "#2a9d8f" },
  { slug: "places", name: "Places", emoji: "📍", color: "#e76f51" },
  { slug: "architecture", name: "Architecture", emoji: "🏛️", color: "#264653" },
  { slug: "hobbies", name: "Daily Hobbies", emoji: "🎨", color: "#e9c46a" },
  { slug: "movies", name: "Movies", emoji: "🎬", color: "#9b2226" },
  { slug: "books", name: "Books", emoji: "📚", color: "#606c38" },
];

// ==================== In-Memory Data Store ====================
let posts = [];
let nextId = 1;
let nextCommentId = 1;

// ==================== Multer (Image Upload) ====================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "public", "uploads"));
  },
  filename: function (req, file, cb) {
    var uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    var ext = path.extname(file.originalname);
    cb(null, uniqueName + ext);
  },
});

var fileFilter = function (req, file, cb) {
  var allowed = /jpeg|jpg|png|gif|webp/;
  var extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  var mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpg, png, gif, webp) are allowed."));
  }
};

var upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// ==================== Middleware ====================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// Make categories available to all templates
app.use(function (req, res, next) {
  res.locals.categories = CATEGORIES;
  next();
});

// ==================== Helpers ====================
function findPost(id) {
  return posts.find(function (p) {
    return p.id === parseInt(id);
  });
}

function findCategory(slug) {
  return CATEGORIES.find(function (c) {
    return c.slug === slug;
  });
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ==================== Routes ====================

// HOME — list all posts, optionally filtered by category
app.get("/", function (req, res) {
  var categorySlug = req.query.category;
  var filtered = posts;
  var activeCategory = null;

  if (categorySlug) {
    activeCategory = findCategory(categorySlug);
    filtered = posts.filter(function (p) {
      return p.category === categorySlug;
    });
  }

  res.render("home", {
    posts: filtered,
    activeCategory: activeCategory,
  });
});

// NEW — show create-post form
app.get("/posts/new", function (req, res) {
  var preselect = req.query.category || "";
  res.render("create", { preselect: preselect });
});

// CREATE — handle new post with optional image
app.post("/posts", upload.single("image"), function (req, res) {
  var title = req.body.title;
  var author = req.body.author;
  var content = req.body.content;
  var category = req.body.category;

  var post = {
    id: nextId++,
    title: title.trim(),
    author: author.trim() || "Anonymous",
    content: content.trim(),
    category: category,
    categoryData: findCategory(category),
    image: req.file ? "/uploads/" + req.file.filename : null,
    date: formatDate(),
    updatedDate: null,
    comments: [],
  };

  posts.unshift(post);
  res.redirect("/");
});

// SHOW — view a single post with comments
app.get("/posts/:id", function (req, res) {
  var post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");
  res.render("post", { post: post });
});

// ADD COMMENT
app.post("/posts/:id/comments", function (req, res) {
  var post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");

  var comment = {
    id: nextCommentId++,
    author: req.body.commentAuthor.trim() || "Anonymous",
    text: req.body.commentText.trim(),
    date: formatDate(),
    time: formatTime(),
  };

  post.comments.push(comment);
  res.redirect("/posts/" + post.id + "#comments");
});

// DELETE COMMENT
app.delete("/posts/:postId/comments/:commentId", function (req, res) {
  var post = findPost(req.params.postId);
  if (!post) return res.status(404).render("404");

  post.comments = post.comments.filter(function (c) {
    return c.id !== parseInt(req.params.commentId);
  });

  res.redirect("/posts/" + post.id + "#comments");
});

// EDIT — show the edit form
app.get("/posts/:id/edit", function (req, res) {
  var post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");
  res.render("edit", { post: post });
});

// UPDATE — handle edit with optional new image
app.put("/posts/:id", upload.single("image"), function (req, res) {
  var post = findPost(req.params.id);
  if (!post) return res.status(404).render("404");

  post.title = req.body.title.trim();
  post.author = req.body.author.trim() || "Anonymous";
  post.content = req.body.content.trim();
  post.category = req.body.category;
  post.categoryData = findCategory(req.body.category);
  post.updatedDate = formatDate();

  // Only replace image if a new one was uploaded
  if (req.file) {
    post.image = "/uploads/" + req.file.filename;
  }

  // Allow removing the image
  if (req.body.removeImage === "true") {
    post.image = null;
  }

  res.redirect("/posts/" + post.id);
});

// DELETE — remove a post
app.delete("/posts/:id", function (req, res) {
  posts = posts.filter(function (p) {
    return p.id !== parseInt(req.params.id);
  });
  res.redirect("/");
});

// 404 catch-all
app.use(function (req, res) {
  res.status(404).render("404");
});

// ==================== Start Server ====================
app.listen(PORT, function () {
  console.log("Blog server running at http://localhost:" + PORT);
});
