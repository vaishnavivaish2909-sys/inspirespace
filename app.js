// InspireSpace - Supabase connection
const SUPABASE_URL = "https://obfdhqoshgfhnfnoccsb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_i4QosRg5IZXKWPaWkj5RMQ_PoOBQhCH";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
const starterPosts = [
  {
    id: 1, title: "Small habits that make learning easier", category: "Education",
    excerpt: "A few practical ways to build a consistent learning routine and make progress one day at a time.",
    author: "InspireSpace Team", date: "June 12, 2026", read: "4 min read",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2, title: "Useful digital tools for everyday creativity", category: "Technology",
    excerpt: "Explore simple tools that can help you organise ideas, learn new skills and bring projects to life.",
    author: "Aarav M.", date: "June 10, 2026", read: "5 min read",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3, title: "What we learn when we come together", category: "Activities",
    excerpt: "Community activities create opportunities to exchange knowledge, build confidence and make connections.",
    author: "InspireSpace Team", date: "June 08, 2026", read: "3 min read",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 4, title: "Make room for a more balanced day", category: "Lifestyle",
    excerpt: "A thoughtful approach to planning your day, protecting your focus and making time for what matters.",
    author: "Mira S.", date: "June 05, 2026", read: "4 min read",
    image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 5, title: "A beginner's guide to sharing your ideas online", category: "Technology",
    excerpt: "Start with a clear message, useful details and a point of view that makes your contribution valuable.",
    author: "InspireSpace Team", date: "June 02, 2026", read: "6 min read",
    image: "https://images.unsplash.com/photo-1455390582262-044c352b9a9f?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 6, title: "Celebrate the progress you make", category: "Lifestyle",
    excerpt: "Progress is not always dramatic. Learn to notice small wins and use them to keep moving forward.",
    author: "Nisha K.", date: "May 29, 2026", read: "3 min read",
    image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=900&q=80"
  }
];
let posts = [];
let activeCategory = "All";

const grid = document.getElementById("articleGrid");
const searchInput = document.getElementById("articleSearch");
const emptyState = document.getElementById("emptyState");
const postDialog = document.getElementById("postDialog");
const loginDialog = document.getElementById("loginDialog");
const postForm = document.getElementById("postForm");
const toast = document.getElementById("toast");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatArticleContent(markdown) {
  const safe = escapeHTML(markdown || "");

  return safe
    .split(/\n{2,}/)
    .map(block => {
      if (block.startsWith("## ")) {
        return `<h2>${block.slice(3)}</h2>`;
      }

      if (block.startsWith("# ")) {
        return `<h2>${block.slice(2)}</h2>`;
      }

      return `<p>${block
        .replace(/\n/g, "<br>")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`;
    })
    .join("");
}

function renderPosts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = posts.filter(post => {
    const categoryMatch = activeCategory === "All" || post.category === activeCategory;
    const searchMatch = `${post.title} ${post.excerpt} ${post.author} ${post.category}`.toLowerCase().includes(query);
    return categoryMatch && searchMatch;
  
  });

  grid.innerHTML = filtered.map(post => `
    <article class="article-card" data-post-id="${post.id}">
      <div class="article-image">
        <img src="${escapeHTML(post.image || "https://images.unsplash.com/photo-1455390582262-044c352b9a9f?auto=format&fit=crop&w=900&q=80")}" alt="" loading="lazy">
        <span class="category-label">${escapeHTML(post.category)}</span>
      </div>
      <div class="article-body">
  <h3>${escapeHTML(post.title)}</h3>
  <p>${escapeHTML(post.excerpt)}</p>

  <div class="bookmark-row">
    <button class="bookmark-btn" data-bookmark-id="${post.id}">
      ${post.bookmarkedByMe ? "🔖 Saved" : "🔖 Bookmark"}
    </button>

    ${post.canDelete ? `<button class="delete-article-btn" data-delete-id="${post.id}">Delete Article</button>` : ""}
    <button class="download-pdf-btn" data-download-id="${post.id}">
  📥 Download PDF
</button>
  </div>
</div>
<div class="article-meta">
          <span class="author"><span class="author-avatar">${escapeHTML(post.author.charAt(0).toUpperCase())}</span>${escapeHTML(post.author)}</span>
          <span>${escapeHTML(post.read || "New post")}</span>
        </div>
      <button class="like-btn" data-like-id="${post.id}" aria-label="Like">
<svg viewBox="0 0 24 24" width="21" height="21"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round">
  <path d="M7 10v12"/>
  <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 3a3 3 0 0 1 3 2.88Z"/>
</svg>
      <span class="like-count">0</span>
</button>

<button class="dislike-btn" data-dislike-id="${post.id}" aria-label="Dislike">
  <svg viewBox="0 0 24 24" width="21" height="21"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round">
  <path d="M7 14V2"/>
  <path d="M15 18.12 14 14h5.83a2 2 0 0 0 1.92-2.56l-2.33-8A2 2 0 0 0 17.5 2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2.76a2 2 0 0 1 1.79 1.11L12 21a3 3 0 0 0 3-2.88Z"/>
</svg>
  <span class="dislike-count">0</span>
</button>
<div class="comments-section" data-comment-post-id="${post.id}">
  <h4>Comments</h4>

  <div class="comments-list" data-comments-for="${post.id}">
  ${post.comments.length
    ? post.comments.map(comment => `
      <div class="comment-item" data-comment-id="${comment.id}">
        <strong>${escapeHTML(comment.author)}</strong>
        <p>${escapeHTML(comment.content)}</p>

        ${comment.canEdit ? `
          <button class="edit-comment-btn" data-edit-comment="${comment.id}">Edit</button>
          <button class="delete-comment-btn" data-delete-comment="${comment.id}">Delete</button>
        ` : ""}
      </div>
    `).join("")
    : "<p class='no-comments'>Be the first to comment!</p>"
  }
</div>

  <form class="comment-form" data-comment-form="${post.id}">
    <textarea
      name="comment"
      placeholder="Share your thoughts about this article..."
      maxlength="1000"
      required
    ></textarea>

    <button type="submit" class="comment-submit-btn">
      Post Comment
    </button>
  </form>
</div>
      </div>
    </article>`).join("");
grid.querySelectorAll(".like-btn").forEach(button => {
  const postId = button.dataset.likeId;
  const post = posts.find(item => String(item.id) === postId);

  if (!post) return;

  button.querySelector(".like-count").textContent = post.likeCount || 0;
  button.classList.toggle("liked", post.likedByMe || false);
});

grid.querySelectorAll(".dislike-btn").forEach(button => {
  const postId = button.dataset.dislikeId;
  const post = posts.find(item => String(item.id) === postId);

  if (!post) return;

  button.querySelector(".dislike-count").textContent = post.dislikeCount || 0;
  button.classList.toggle("disliked", post.dislikedByMe || false);
});

    emptyState.classList.toggle("hidden", filtered.length !== 0);
    // Display my own Articles
const myArticlesGrid = document.getElementById("myArticlesGrid");

const myArticles = posts.filter(post => post.canDelete);

myArticlesGrid.innerHTML = myArticles.map(post => `
  <article class="article-card">
    <div class="article-body">
      <span class="category-label">${escapeHTML(post.category)}</span>
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.excerpt)}</p>
      <p class="author">By ${escapeHTML(post.author)}</p>
    </div>
  </article>
`).join("");
// Display my liked Articles
const myLikedArticlesGrid = document.getElementById("myLikedArticlesGrid");

const myLikedArticles = posts.filter(post => post.likedByMe);

myLikedArticlesGrid.innerHTML = myLikedArticles.map(post => `
  <article class="article-card">
    <div class="article-body">
      <span class="category-label">${escapeHTML(post.category)}</span>
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.excerpt)}</p>
      <p class="author">By ${escapeHTML(post.author)}</p>
    </div>
  </article>
`).join("");
// Update Dashboard statistics
// Update Dashboard statistics
const myArticleCount = document.getElementById("myArticleCount");
const myBookmarkCount = document.getElementById("myBookmarkCount");
const myLikeCount = document.getElementById("myLikeCount");

if (myArticleCount) {
  myArticleCount.textContent =
    posts.filter(post => post.canDelete).length;
}

if (myBookmarkCount) {
  myBookmarkCount.textContent =
    posts.filter(post => post.bookmarkedByMe).length;
}

if (myLikeCount) {
  myLikeCount.textContent =
    posts.filter(post => post.likedByMe).length;
}
    // Display saved Articles in My Bookmarks
const bookmarksGrid = document.getElementById("bookmarksGrid");

const savedPosts = posts.filter(post => post.bookmarkedByMe);
console.log("All articles:", posts.length);
console.log("Saved articles:", savedPosts.length);
console.log("Bookmark status:", posts.map(post => ({
  title: post.title,
  saved: post.bookmarkedByMe
})));
bookmarksGrid.innerHTML = savedPosts.map(post => `
  <article class="article-card" data-post-id="${post.id}">
    <div class="article-image">
      <img src="${escapeHTML(post.image || "https://images.unsplash.com/photo-1455390582262-044c352b9a9f?auto=format&fit=crop&w=900&q=80")}" alt="">
      <span class="category-label">${escapeHTML(post.category)}</span>
    </div>
    <div class="article-body">
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.excerpt)}</p>
      <button class="bookmark-btn" data-bookmark-id="${post.id}">
        🔖 Remove Bookmark
      </button>
      <button class="download-pdf-btn" data-download-id="${post.id}">
  📥 Download PDF
</button>
      <p class="author">By ${escapeHTML(post.author)}</p>
    </div>
  </article>
`).join("");
}

async function openPostDialog() {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    alert("Please log in to write a post on InspireSpace.");
    loginDialog.showModal();
    return;
  }

  postForm.reset();
  document.getElementById("formFeedback").textContent = "";
  postDialog.showModal();
}


function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
}

document.querySelectorAll("#headerWriteBtn, #heroWriteBtn, #bannerWriteBtn").forEach(button => {
  button.addEventListener("click", openPostDialog);
});
document.getElementById("closeDialog").addEventListener("click", () => postDialog.close());
document.getElementById("cancelDialog").addEventListener("click", () => postDialog.close());
document.getElementById("loginBtn").addEventListener("click", () => loginDialog.showModal());
document.getElementById("closeLogin").addEventListener("click", () => loginDialog.close());
// Member profile dialog
const profileDialog = document.getElementById("profileDialog");

document.getElementById("profileBtn").addEventListener("click", async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) return;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("display_name, bio, avatar_url")
    .eq("id", session.user.id)
    .single();

  if (error) {
    alert("Could not load profile: " + error.message);
    return;
  }

  document.getElementById("profileName").value = data.display_name || "";
  document.getElementById("profileBio").value = data.bio || "";
// Display saved profile picture
document.getElementById("profileAvatarPreview").src =
  data.avatar_url || "https://via.placeholder.com/120";

// Clear previous file selection
document.getElementById("profileAvatar").value = "";
  profileDialog.showModal();
});

document.getElementById("closeProfile").addEventListener("click", () => {
  profileDialog.close();
});
document.getElementById("saveProfileBtn").addEventListener("click", async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) return;

  const displayName = document.getElementById("profileName").value.trim();
  const bio = document.getElementById("profileBio").value.trim();
  const imageFile = document.getElementById("profileAvatar").files[0];
  const message = document.getElementById("profileMessage");

  if (!displayName) {
    message.textContent = "Please enter your name.";
    return;
  }

  let avatarUrl;

  if (imageFile) {
    const filePath = `${session.user.id}/${Date.now()}-${imageFile.name}`;

    const { error: uploadError } = await supabaseClient
      .storage
      .from("profile-avatars")
      .upload(filePath, imageFile);

    if (uploadError) {
      message.textContent = "Image upload failed: " + uploadError.message;
      return;
    }

    const { data: imageData } = supabaseClient
      .storage
      .from("profile-avatars")
      .getPublicUrl(filePath);

    avatarUrl = imageData.publicUrl;
  }

  const profileUpdate = {
    display_name: displayName,
    bio: bio
  };

  if (avatarUrl) {
    profileUpdate.avatar_url = avatarUrl;
  }

  const { error } = await supabaseClient
    .from("profiles")
    .update(profileUpdate)
    .eq("id", session.user.id);

  if (error) {
    message.textContent = "Could not save profile: " + error.message;
    return;
  }

  message.textContent = "Profile saved successfully!";
});
// InspireSpace member registration and login
let isRegistering = false;

const authForm = document.getElementById("authForm");
const authSwitch = document.getElementById("authSwitch");
const authHeading = document.getElementById("authHeading");
const authSubmit = document.getElementById("authSubmit");
const authMessage = document.getElementById("authMessage");

authSwitch.addEventListener("click", () => {
  isRegistering = !isRegistering;
authHeading.textContent = isRegistering ? "Create Account" : "Member Login";

const nameInput = document.getElementById("authName");
const nameLabel = document.getElementById("authNameLabel");

nameInput.hidden = !isRegistering;
nameLabel.hidden = !isRegistering;
nameInput.required = isRegistering;
  
  authSubmit.textContent = isRegistering ? "Register" : "Log In";
  authSwitch.textContent = isRegistering ? "Log in instead" : "Create an account";
  authMessage.textContent = "";
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("authEmail").value;
  const password = document.getElementById("authPassword").value;

  authSubmit.disabled = true;
  authMessage.textContent = "Please wait...";

  let result;

  if (isRegistering) {
  const fullName = document.getElementById("authName").value.trim();

  result = await supabaseClient.auth.signUp({
    email,
    password,
options: {
 emailRedirectTo: "https://inspirespace.pages.dev/", 
  data: {
    display_name: fullName
  }
}

  });
}
else {
    result = await supabaseClient.auth.signInWithPassword({ email, password });
  }

  authSubmit.disabled = false;

  if (result.error) {
    authMessage.textContent = result.error.message;
    return;
  }

  authMessage.textContent = isRegistering
    ? "Registration successful! Check your email if confirmation is required."
    : "Login successful! Welcome to InspireSpace.";

  if (!isRegistering && result.data.session) {
    loginDialog.close();
  }
});

postForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!postForm.reportValidity()) return;

  const data = new FormData(postForm);
  const content = String(data.get("content")).trim();

  const { data: { session } } =
    await supabaseClient.auth.getSession();

  if (!session) {
    alert("Please log in before submitting your article.");
    return;
  }

  let imageUrl = "https://images.unsplash.com/photo-1455390582262-044c352b9a9f?auto=format&fit=crop&w=900&q=80";

  // Upload selected image to Supabase Storage
  const imageFile = data.get("articleImage");

  if (imageFile && imageFile.size > 0) {
    const fileExtension = imageFile.name.split(".").pop();
    const filePath = `${session.user.id}/${Date.now()}.${fileExtension}`;

    const { error: uploadError } = await supabaseClient
      .storage
      .from("article-images")
      .upload(filePath, imageFile);

    if (uploadError) {
      alert("Image upload failed: " + uploadError.message);
      return;
    }

    const { data: imageData } = supabaseClient
      .storage
      .from("article-images")
      .getPublicUrl(filePath);

    imageUrl = imageData.publicUrl;
  }

  const post = {
    author: String(data.get("author")).trim(),
    title: String(data.get("title")).trim(),
    category: String(data.get("category")),
    excerpt: String(data.get("excerpt")).trim(),
    content,
    image: imageUrl
  };

  const { data: savedPost, error } = await supabaseClient
    .from("posts")
    .insert({
      author_id: session.user.id,
      title: post.title,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      image_url: post.image
    })
    .select()
    .single();

  if (error) {
    console.error("Post saving error:", error.message);
    alert("Could not save your article: " + error.message);
    return;
  }

  post.id = savedPost.id;
  posts = [post, ...posts];

  postDialog.close();
  activeCategory = "All";

  document.querySelectorAll(".filter-chip").forEach(chip => {
    chip.classList.toggle(
      "selected",
      chip.dataset.category === "All"
    );
  });

  searchInput.value = "";
  renderPosts();

  showToast("Your article was submitted successfully!");
});

document.querySelectorAll(".filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    activeCategory = chip.dataset.category;
    document.querySelectorAll(".filter-chip").forEach(item => item.classList.toggle("selected", item === chip));
    renderPosts();
  });
});
searchInput.addEventListener("input", renderPosts);
document.getElementById("allPostsBtn").addEventListener("click", () => {
  activeCategory = "All";
  searchInput.value = "";
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("selected", chip.dataset.category === "All"));
  renderPosts();
});
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

async function loadPosts() {
  const { data, error } = await supabaseClient
    .from("published_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading posts:", error.message);
    return;
  }

  // Get shared likes from Supabase
  const { data: likesData, error: likesError } = await supabaseClient
    .from("likes")
.select("post_id, user_id, reaction");

  if (likesError) {
    console.error("Error loading likes:", likesError.message);
    return;
  }
  // Get names of members who liked each article
const { data: likeNames, error: namesError } = await supabaseClient
  .from("story_like_names")
  .select("post_id, display_name");

if (namesError) {
  console.error("Error loading like names:", namesError.message);
  return;
}

  const { data: { user } } = await supabaseClient.auth.getUser();
  // Load comments for all articles
const { data: commentsData, error: commentsError } = await supabaseClient
  .from("comments")
  .select(`
    id,
    post_id,
    user_id,
    content,
    created_at,
    profiles(display_name)
  `)
  .order("created_at", { ascending: true });

if (commentsError) {
  console.error("Error loading comments:", commentsError.message);
  return;
}
// Get this member's bookmarks
let bookmarksData = [];

if (user) {
  const { data, error: bookmarksError } = await supabaseClient
    .from("bookmarks")
    .select("post_id")
    .eq("user_id", user.id);

  if (bookmarksError) {
    console.error("Error loading bookmarks:", bookmarksError.message);
    return;
  }

  bookmarksData = data || [];
  // Get this member's liked Articles
var likedArticlesData = [];

if (user) {
  const { data, error: likedArticlesError } = await supabaseClient
    .from("likes")
    .select("post_id")
    .eq("user_id", user.id);

  if (likedArticlesError) {
    console.error("Error loading liked Articles:", likedArticlesError.message);
    return;
  }

  likedArticlesData = data || [];
}
}
  posts = data.map(post => {
    const postLikes = likesData.filter(
  like => like.post_id === post.id && like.reaction === "like"
);

const postDislikes = likesData.filter(
  like => like.post_id === post.id && like.reaction === "dislike"
);
    return {
      id: post.id,
author_id: post.author_id,
canDelete: user && post.author_id === user.id,
title: post.title,
      category: post.category,
      excerpt: post.excerpt || "",
      content: post.content || "",
      author: post.display_name || "InspireSpace Member",
      image: post.image_url,
      read: "Community Article",
      likeCount: postLikes.length,
      dislikeCount: postDislikes.length,
likedByMe: user
  ? postLikes.some(like => like.user_id === user.id)
  : false,
  dislikedByMe: user
  ? postDislikes.some(dislike => dislike.user_id === user.id)
  : false,
  bookmarkedByMe: user
  ? bookmarksData.some(
      bookmark => String(bookmark.post_id) === String(post.id)
    )
  : false,
  likedByMe: user
  ? likedArticlesData.some(like => like.post_id === post.id)
  : false,
likedBy: likeNames
  .filter(like => like.post_id === post.id)
  .map(like => like.display_name),

comments: commentsData
  .filter(comment => comment.post_id === post.id)
  .map(comment => ({
    id: comment.id,
    user_id: comment.user_id,
    canEdit: user && comment.user_id === user.id,
    content: comment.content,
    author: comment.profiles?.display_name || "InspireSpace Member",
    created_at: comment.created_at
  }))

    };
  });

  renderPosts();
}


loadPosts();

// Test InspireSpace Supabase connection
async function testSupabaseConnection() {
  const { data, error } = await supabaseClient
    .from("published_posts")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection error:", error.message);
  } else {
    console.log("InspireSpace connected to Supabase successfully!");
  }
}

testSupabaseConnection();

// Check whether a member is already logged in
async function checkLoginStatus() {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (session) {
    console.log("Welcome back to InspireSpace!");

    document.getElementById("memberEmail").textContent = session.user.email;
    document.getElementById("loginBtn").style.display = "none";
    document.getElementById("logoutBtn").style.display = "inline-block";
document.getElementById("profileBtn").style.display = "inline-block";
document.getElementById("dashboardBtn").style.display = "inline-block";
// Display member's name in Dashboard
const { data: memberProfile } = await supabaseClient
  .from("profiles")
  .select("display_name")
  .eq("id", session.user.id)
  .single();

const memberName = memberProfile?.display_name || "Member";

document.getElementById("dashboardWelcome").textContent =
  `Welcome, ${memberName}! ❤️`;
  } else {
    console.log("No member is currently logged in.");

    document.getElementById("memberEmail").textContent = "";
    document.getElementById("loginBtn").style.display = "inline-block";
    document.getElementById("logoutBtn").style.display = "none";
    document.getElementById("dashboardBtn").style.display = "none";
    document.getElementById("profileBtn").style.display = "none";
    document.getElementById("profileBtn").style.display = "none";
  }
}

checkLoginStatus();

// InspireSpace logout
document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  document.getElementById("memberEmail").textContent = "";
  document.getElementById("loginBtn").style.display = "inline-block";
  document.getElementById("logoutBtn").style.display = "none";

  alert("You have logged out successfully!");
});

const readArticleDialog = document.getElementById("readArticleDialog");

grid.addEventListener("click", event => {
  if (event.target.closest(
    ".delete-article-btn, .comments-section, .like-btn, .dislike-btn, .bookmark-btn"
  )) return;

  const card = event.target.closest(".article-card");
  if (!card) return;

  const post = posts.find(item => String(item.id) === card.dataset.postId);
  if (!post) return;
const Image = document.getElementById("readarticleImage");
articleImage.src = post.image || "https://images.unsplash.com/photo-1455390582262-044c352b9a9f?auto=format&fit=crop&w=900&q=80";
articleImage.alt = post.title;
  document.getElementById("readarticleTitle").textContent = post.title;
  document.getElementById("readarticleAuthor").textContent = "By " + post.author;
  document.getElementById("readarticleCategory").textContent = post.category;
  document.getElementById("readarticleContent").innerHTML = formatarticleContent(post.content || post.excerpt);
  readArticleDialog.showModal();
});

document.getElementById("closeArticleDialog").addEventListener("click", () => {
  readArticleDialog.close();
});
// Shared Supabase Like feature
// Shared Like and Dislike feature
grid.addEventListener("click", async event => {
  const likeButton = event.target.closest(".like-btn");
  const dislikeButton = event.target.closest(".dislike-btn");

  if (!likeButton && !dislikeButton) return;

  const button = likeButton || dislikeButton;
  const postId = likeButton
    ? likeButton.dataset.likeId
    : dislikeButton.dataset.dislikeId;

  const reaction = likeButton ? "like" : "dislike";

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    alert("Please log in to react to an article.");
    loginDialog.showModal();
    return;
  }

  const post = posts.find(item => String(item.id) === postId);
  if (!post) return;

  button.disabled = true;

  const alreadySelected = reaction === "like"
    ? post.likedByMe
    : post.dislikedByMe;

  // Remove the member's existing reaction
  const { error: deleteError } = await supabaseClient
    .from("likes")
    .delete()
    .eq("post_id", postId)
    .eq("user_id", user.id);

  if (deleteError) {
    alert("Could not update reaction: " + deleteError.message);
    button.disabled = false;
    return;
  }

  // Add the new reaction unless the same button was already selected
  if (!alreadySelected) {
    const { error: insertError } = await supabaseClient
      .from("likes")
      .insert({
        post_id: postId,
        user_id: user.id,
        reaction: reaction
      });

    if (insertError) {
      alert("Could not save reaction: " + insertError.message);
    }
  }

  await loadPosts();
});
// Save or remove a article bookmark
grid.addEventListener("click", async event => {
  const button = event.target.closest(".bookmark-btn");
  if (!button) return;

  const postId = button.dataset.bookmarkId;

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    alert("Please log in to bookmark a article.");
    loginDialog.showModal();
    return;
  }

  button.disabled = true;

  const post = posts.find(item => String(item.id) === String(postId));
  if (!post) {
  console.error("Article not found for bookmark:", postId);
  return;
}

  if (post.bookmarkedByMe) {
    const { error } = await supabaseClient
      .from("bookmarks")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", user.id);

    if (error) {
      alert("Could not remove bookmark: " + error.message);
    }
  } else {
    const { error } = await supabaseClient
      .from("bookmarks")
      .insert({
        post_id: postId,
        user_id: user.id
      });

    if (error) {
      alert("Could not save bookmark: " + error.message);
    }
  }

  await loadPosts();
});
// Delete your own article and uploaded image
grid.addEventListener("click", async event => {
  const button = event.target.closest(".delete-article-btn");
  if (!button) return;

  const postId = button.dataset.deleteId;

  if (!confirm("Are you sure you want to delete this article?")) {
    return;
  }

  button.disabled = true;

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    alert("Please log in first.");
    button.disabled = false;
    return;
  }

  // Get the article image URL
  const { data: article, error: fetchError } = await supabaseClient
    .from("posts")
    .select("image_url")
    .eq("id", postId)
    .single();

  if (fetchError) {
    alert("Could not find article: " + fetchError.message);
    button.disabled = false;
    return;
  }

  // Delete the Article
  const { error } = await supabaseClient
    .from("posts")
    .delete()
    .eq("id", postId);

  if (error) {
    alert("Could not delete article: " + error.message);
    button.disabled = false;
    return;
  }

  // Delete its uploaded image from Storage
  const imageUrl = article.image_url || "";
  const marker = "/storage/v1/object/public/article-images/";
  const imagePath = imageUrl.includes(marker)
    ? decodeURIComponent(imageUrl.split(marker)[1].split("?")[0])
    : null;

  if (imagePath && imagePath.split("/")[0] === user.id) {
    const { error: imageError } = await supabaseClient
      .storage
      .from("article-images")
      .remove([imagePath]);

    if (imageError) {
      console.error("Image deletion error:", imageError.message);
    }
  }

  await loadPosts();
  showToast("Your article was deleted successfully!");
});
// Open Dashboard
document.getElementById("dashboardBtn").addEventListener("click", () => {
  document.getElementById("dashboardDialog").showModal();
});

// Close Dashboard
document.getElementById("closeDashboard").addEventListener("click", () => {
  document.getElementById("dashboardDialog").close();
});
document.getElementById("dashboardProfile").addEventListener("click", () => {
  document.getElementById("dashboardDialog").close();
  document.getElementById("profileBtn").click();
});
document.getElementById("dashboardBookmarks").addEventListener("click", () => {
  document.getElementById("dashboardDialog").close();

  setTimeout(() => {
    document.getElementById("myBookmarks").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, 200);
});

document.getElementById("dashboardArticles").addEventListener("click", () => {
  document.getElementById("dashboardDialog").close();

  setTimeout(() => {
    document.getElementById("myArticles").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, 200);
});

document.getElementById("dashboardLikes").addEventListener("click", () => {
  document.getElementById("dashboardDialog").close();

  setTimeout(() => {
    document.getElementById("myLikedArticles").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }, 200);
});

function openProfileImage() {
  const imageUrl = document.getElementById("profileAvatarPreview").src;
  window.open(imageUrl, "_blank");
}
// Open file picker when Edit Photo is clicked
const editPhotoButton = document.getElementById("editProfilePhoto");
const avatarInput = document.getElementById("profileAvatar");
const deletePhotoButton = document.getElementById("deleteProfilePhoto");

const editorDialog = document.getElementById("photoEditorDialog");
const canvas = document.getElementById("photoEditorCanvas");
const ctx = canvas.getContext("2d");

let editorImage = new Image();
let rotation = 0;

editPhotoButton.addEventListener("click", () => {
  avatarInput.click();
});

// Open editor after selecting a picture
avatarInput.addEventListener("change", () => {
  const file = avatarInput.files[0];

  if (!file) return;

  const imageUrl = URL.createObjectURL(file);

  editorImage.onload = () => {
    rotation = 0;
    canvas.width = editorImage.naturalWidth;
    canvas.height = editorImage.naturalHeight;

    document.getElementById("photoBrightness").value = 100;
    document.getElementById("photoContrast").value = 100;

    updatePhotoEditor();
    editorDialog.showModal();

    URL.revokeObjectURL(imageUrl);
  };

  editorImage.src = imageUrl;
});

// Apply photo adjustments
function updatePhotoEditor() {
  if (!editorImage.complete || !editorImage.naturalWidth) return;

  const brightness = document.getElementById("photoBrightness").value;
  const contrast = document.getElementById("photoContrast").value;

  const sideways = rotation % 180 !== 0;

  canvas.width = sideways
    ? editorImage.naturalHeight
    : editorImage.naturalWidth;

  canvas.height = sideways
    ? editorImage.naturalWidth
    : editorImage.naturalHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 180);
  ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

  ctx.drawImage(
    editorImage,
    -editorImage.naturalWidth / 2,
    -editorImage.naturalHeight / 2
  );

  ctx.restore();
}
// Profile photo erase brush
const eraseButton = document.getElementById("erasePhoto");
// Undo and Redo history
let photoUndoStack = [];
let photoRedoStack = [];

function savePhotoState() {
  photoUndoStack.push(canvas.toDataURL("image/png"));

  if (photoUndoStack.length > 30) {
    photoUndoStack.shift();
  }

  photoRedoStack = [];
}

function restorePhotoState(imageData) {
  const image = new Image();

  image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);

    editorImage = new Image();
    editorImage.src = imageData;

    rotation = 0;

    document.getElementById("photoBrightness").value = 100;
    document.getElementById("photoContrast").value = 100;
  };

  image.src = imageData;
}

document.getElementById("undoPhoto").addEventListener("click", () => {
  if (photoUndoStack.length === 0) return;

  photoRedoStack.push(canvas.toDataURL("image/png"));

  restorePhotoState(photoUndoStack.pop());
});

document.getElementById("redoPhoto").addEventListener("click", () => {
  if (photoRedoStack.length === 0) return;

  photoUndoStack.push(canvas.toDataURL("image/png"));

  restorePhotoState(photoRedoStack.pop());
});
let eraseMode = false;
let isErasing = false;

eraseButton.addEventListener("click", () => {
  eraseMode = !eraseMode;

  canvas.classList.toggle("erase-mode", eraseMode);
  cropContainer.classList.toggle("erase-mode", eraseMode);

  eraseButton.textContent = eraseMode ? "Done Erasing" : "Erase";
});

canvas.addEventListener("pointerdown", event => {
  if (!eraseMode) return;

  savePhotoState();

  isErasing = true;
  eraseOnPhoto(event);
});

canvas.addEventListener("pointermove", event => {
  if (!eraseMode || !isErasing) return;

  eraseOnPhoto(event);
});

canvas.addEventListener("pointerup", () => {
  isErasing = false;
});

canvas.addEventListener("pointercancel", () => {
  isErasing = false;
});

function eraseOnPhoto(event) {
  const rect = canvas.getBoundingClientRect();

  const x = (event.clientX - rect.left) * canvas.width / rect.width;
  const y = (event.clientY - rect.top) * canvas.height / rect.height;

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(x, y, Math.max(12, canvas.width * 0.025), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
// Move and resize the crop selection
const cropSelection = document.getElementById("cropSelection");
const cropContainer = document.getElementById("cropContainer");

let cropAction = null;
let startX = 0;
let startY = 0;
let startLeft = 0;
let startTop = 0;
let startWidth = 0;
let startHeight = 0;

cropSelection.addEventListener("pointerdown", event => {
  event.preventDefault();

  const rect = cropSelection.getBoundingClientRect();
  const parentRect = cropContainer.getBoundingClientRect();

  startX = event.clientX;
  startY = event.clientY;

  startLeft = rect.left - parentRect.left;
  startTop = rect.top - parentRect.top;
  startWidth = rect.width;
  startHeight = rect.height;

  cropAction =
    event.clientX > rect.right - 25 &&
    event.clientY > rect.bottom - 25
      ? "resize"
      : "move";

  cropSelection.setPointerCapture(event.pointerId);
});

cropSelection.addEventListener("pointermove", event => {
  if (!cropAction) return;

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  if (cropAction === "move") {
    const maxLeft = cropContainer.clientWidth - cropSelection.offsetWidth;
    const maxTop = cropContainer.clientHeight - cropSelection.offsetHeight;

    cropSelection.style.left =
      Math.max(0, Math.min(maxLeft, startLeft + dx)) + "px";

    cropSelection.style.top =
      Math.max(0, Math.min(maxTop, startTop + dy)) + "px";
  } else {
    const maxWidth = cropContainer.clientWidth - startLeft;
    const maxHeight = cropContainer.clientHeight - startTop;

    cropSelection.style.width =
      Math.max(30, Math.min(maxWidth, startWidth + dx)) + "px";

    cropSelection.style.height =
      Math.max(30, Math.min(maxHeight, startHeight + dy)) + "px";
  }
});

cropSelection.addEventListener("pointerup", () => {
  cropAction = null;
});

cropSelection.addEventListener("pointercancel", () => {
  cropAction = null;
});
// Apply selected crop area
document.getElementById("cropPhoto").addEventListener("click", () => {
    savePhotoState();
  const canvasRect = canvas.getBoundingClientRect();
  const selectionRect = cropSelection.getBoundingClientRect();

  const scaleX = canvas.width / canvasRect.width;
  const scaleY = canvas.height / canvasRect.height;

  const cropX = (selectionRect.left - canvasRect.left) * scaleX;
  const cropY = (selectionRect.top - canvasRect.top) * scaleY;

  const cropWidth = selectionRect.width * scaleX;
  const cropHeight = selectionRect.height * scaleY;

  if (cropWidth < 1 || cropHeight < 1) return;

  const croppedCanvas = document.createElement("canvas");
  croppedCanvas.width = Math.round(cropWidth);
  croppedCanvas.height = Math.round(cropHeight);

  croppedCanvas.getContext("2d").drawImage(
    canvas,
    cropX, cropY, cropWidth, cropHeight,
    0, 0, croppedCanvas.width, croppedCanvas.height
  );

  editorImage.onload = () => {
    rotation = 0;
    updatePhotoEditor();

    cropSelection.style.left = "10%";
    cropSelection.style.top = "10%";
    cropSelection.style.width = "80%";
    cropSelection.style.height = "80%";
  };

  editorImage.src = croppedCanvas.toDataURL("image/png");
});

document.getElementById("photoBrightness").addEventListener(
  "input", updatePhotoEditor
);

document.getElementById("photoContrast").addEventListener(
  "input", updatePhotoEditor
);
// Crop picture to a square

// Rotate picture
document.getElementById("rotatePhoto").addEventListener("click", () => {
  savePhotoState();

  rotation = (rotation + 90) % 360;
  updatePhotoEditor();
});

// Save edited picture for profile upload
document.getElementById("saveEditedPhoto").addEventListener("click", () => {
  canvas.toBlob(blob => {
    if (!blob) return;

    const editedFile = new File(
      [blob],
      "profile-picture.png",
      { type: "image/png" }
    );

    const transfer = new DataTransfer();
    transfer.items.add(editedFile);
    avatarInput.files = transfer.files;

    document.getElementById("profileAvatarPreview").src =
      URL.createObjectURL(blob);

    editorDialog.close();
    alert("Photo edited! Now click Save Profile to upload it.");
  }, "image/png");
});

// Close editor
document.getElementById("closePhotoEditor").addEventListener("click", () => {
  editorDialog.close();
});

// Delete picture
deletePhotoButton.addEventListener("click", () => {
  document.getElementById("profileAvatarPreview").src =
    "https://via.placeholder.com/120";

  avatarInput.value = "";
});
// Preview selected profile picture
document.getElementById("profileAvatar").addEventListener("change", event => {
  const file = event.target.files[0];

  if (file) {
    document.getElementById("profileAvatarPreview").src =
      URL.createObjectURL(file);
  }
});

// Delete profile picture
document.getElementById("deleteProfilePhoto").addEventListener("click", () => {
  document.getElementById("profileAvatarPreview").src =
    "https://via.placeholder.com/120";

  document.getElementById("profileAvatar").value = "";
});
// Post a comment on an article
grid.addEventListener("submit", async event => {
  const form = event.target.closest(".comment-form");
  if (!form) return;

  event.preventDefault();

  const postId = form.dataset.commentForm;
  const textarea = form.querySelector('textarea[name="comment"]');
  const content = textarea.value.trim();

  if (!content) return;

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    alert("Please log in to comment.");
    loginDialog.showModal();
    return;
  }

  const button = form.querySelector(".comment-submit-btn");
  button.disabled = true;

  const { error } = await supabaseClient
    .from("comments")
    .insert({
      post_id: postId,
      user_id: user.id,
      content: content
    });

  if (error) {
    alert("Could not post comment: " + error.message);
    button.disabled = false;
    return;
  }

  await loadPosts();
});
// Edit or delete your own comments
grid.addEventListener("click", async event => {
  const editButton = event.target.closest(".edit-comment-btn");
  const deleteButton = event.target.closest(".delete-comment-btn");

  if (!editButton && !deleteButton) return;

  const commentId = editButton
    ? editButton.dataset.editComment
    : deleteButton.dataset.deleteComment;

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    alert("Please log in first.");
    return;
  }
if (editButton) {
  const post = posts.find(item =>
    item.comments.some(comment => comment.id === commentId)
  );

  const comment = post?.comments.find(item => item.id === commentId);
  if (!comment || !comment.canEdit) return;

  document.getElementById("editCommentText").value = comment.content;
  document.getElementById("editCommentDialog").dataset.commentId = commentId;

  document.getElementById("editCommentDialog").showModal();
  return;
}
  
if (deleteButton) {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    const { error } = await supabaseClient
      .from("comments")
      .delete()
      .eq("id", commentId)
      .eq("user_id", user.id);

    if (error) {
      alert("Could not delete comment: " + error.message);
      return;
    }
  }

  await loadPosts();
});
// Custom comment edit dialog controls
document.addEventListener("click", async (event) => {
  const dialog = document.getElementById("editCommentDialog");
  const textarea = document.getElementById("editCommentText");

  // Cancel or close button
  if (
    event.target.closest("#cancelEditComment") ||
    event.target.closest("#closeEditComment")
  ) {
    dialog.close();
    dialog.dataset.commentId = "";
    return;
  }

  // Save button
  if (event.target.closest("#saveEditComment")) {
    const commentId = dialog.dataset.commentId;
    const content = textarea.value.trim();

    if (!commentId) return;

    if (!content) {
      alert("Comment cannot be empty.");
      return;
    }

    const saveButton = document.getElementById("saveEditComment");
    saveButton.disabled = true;

    try {
      const { data: { user } } = await supabaseClient.auth.getUser();

      if (!user) {
        alert("Please log in first.");
        return;
      }

      const { error } = await supabaseClient
        .from("comments")
        .update({ content })
        .eq("id", commentId)
        .eq("user_id", user.id);

      if (error) {
        alert("Could not edit comment: " + error.message);
        return;
      }

      dialog.close();
      dialog.dataset.commentId = "";
      await loadPosts();

    } catch (error) {
      alert("Something went wrong: " + error.message);
    } finally {
      saveButton.disabled = false;
    }
  }
});
// Download Article as PDF
document.addEventListener("click", function (event) {
  const button = event.target.closest(".download-pdf-btn");

  if (!button) return;

  const postId = button.dataset.downloadId;

  const post = posts.find(
    item => String(item.id) === String(postId)
  );

  if (!post) {
    alert("Article not found!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const textWidth = pageWidth - margin * 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);

  const titleLines = doc.splitTextToSize(
    post.title,
    textWidth
  );

  doc.text(titleLines, margin, 25);

  let y = 25 + titleLines.length * 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  doc.text("Author: " + post.author, margin, y);
  y += 8;

  doc.text("Category: " + post.category, margin, y);
  y += 15;

  doc.setFontSize(12);

  const contentLines = doc.splitTextToSize(
    post.content || post.excerpt || "",
    textWidth
  );

  contentLines.forEach(line => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }

    doc.text(line, margin, y);
    y += 7;
  });

  const fileName = post.title
    .replace(/[^a-z0-9]/gi, "_")
    .substring(0, 60);

  doc.save(fileName + ".pdf");
});
