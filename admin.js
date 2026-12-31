console.log("Admin JavaScript is running!");

 const ADMIN_SUPABASE_URL ="https://obfdhqoshgfhnfnoccsb.supabase.co";
const ADMIN_SUPABASE_KEY = "sb_publishable_i4QosRg5IZXKWPaWkj5RMQ_PoOBQhCH";

const supabaseClient = supabase.createClient(ADMIN_SUPABASE_URL, ADMIN_SUPABASE_KEY);

let allArticles = [];

console.log("InspireSpace Admin Dashboard connected!");

// Check administrator access
async function checkAdminAccess() {
  const { data: { session }, error } =
    await supabaseClient.auth.getSession();

  const message = document.getElementById("adminMessage");

  if (error || !session) {
    message.textContent = "Please log in to access the admin dashboard.";
    return;
  }

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

  if (profileError || profile?.role !== "admin") {
    message.textContent = "Access denied. Administrators only.";
    return;
  }

  message.textContent = "Welcome, Administrator!";

  await loadPendingPosts();
  await loadAllPosts();
}

// Load pending articles
async function loadPendingPosts() {
  const container = document.getElementById("pendingPosts");

  const { data, error } = await supabaseClient
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    container.textContent = "Could not load articles: " + error.message;
    console.error(error);
    return;
  }

  const pendingPosts = data.filter(
    post => post.status.toLowerCase() === "pending"
  );

  if (pendingPosts.length === 0) {
    container.textContent = "No pending articles found.";
    return;
  }

  container.innerHTML = pendingPosts.map(post => `
    <article class="article-card" style="padding: 20px; margin-bottom: 20px;">
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.excerpt || "")}</p>
      <p>Category: ${escapeHTML(post.category || "")}</p>

      <button class="btn btn-primary"
        data-id="${post.id}"
        data-status="published">
        Approve
      </button>

      <button class="btn btn-quiet"
        data-id="${post.id}"
        data-status="rejected">
        Reject
      </button>
    </article>
  `).join("");
}

// Load all articles
async function loadAllPosts() {
  const container = document.getElementById("allPosts");

  const { data, error } = await supabaseClient
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    container.textContent = "Could not load articles: " + error.message;
    console.error(error);
    return;
  }

  allArticles = data || [];
  console.log("All articles loaded:", allArticles);
  displayAllArticles("all");
}

// Display articles according to selected filter
function displayAllArticles(filter) {
  const container = document.getElementById("allPosts");
console.log("Selected filter:", filter);
console.log("Archived articles:", allArticles.filter(post => post.archived === true));
const filteredArticles = filter === "archived"
  ? allArticles.filter(post => post.archived == true)
  : filter === "all"
    ? allArticles.filter(post => !post.archived)
    : allArticles.filter(post =>
        post.status.toLowerCase() === filter && !post.archived
      );
  if (filteredArticles.length === 0) {
    container.textContent = "No articles found.";
    return;
  }

  container.innerHTML = filteredArticles.map(post => `
    <article class="article-card" style="padding: 20px; margin-bottom: 20px;">
      <h3>${escapeHTML(post.title)}</h3>
      <p>${escapeHTML(post.excerpt || "")}</p>
      <p>Category: ${escapeHTML(post.category || "")}</p>
      <p>Status: ${escapeHTML(post.status)}</p>
      
      ${post.archived
  ? `<button class="btn btn-primary" data-restore-id="${post.id}">
       Restore Article
     </button>`
  : `<button class="btn btn-quiet" data-archive-id="${post.id}">
       Archive Article
     </button>`
}
    </article>
  `).join("");
}

// Safely display text
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Approve and reject buttons
document.getElementById("pendingPosts").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id]");

  if (!button) return;

  const postId = button.dataset.id;
  const newStatus = button.dataset.status;

  button.disabled = true;
  button.textContent = "Please wait...";

  const { error } = await supabaseClient
    .from("posts")
    .update({ status: newStatus })
    .eq("id", postId);

  if (error) {
    alert("Could not update article: " + error.message);
    button.disabled = false;
    button.textContent = newStatus === "published" ? "Approve" : "Reject";
    return;
  }

  alert(
    newStatus === "published"
      ? "Article approved successfully!"
      : "Article rejected successfully!"
  );

  await loadPendingPosts();
  await loadAllPosts();
});

// All Articles filter buttons
document.querySelector(".article-filters").addEventListener("click", function(event) {
  const button = event.target.closest("button[data-filter]");

  if (!button) return;

  displayAllArticles(button.dataset.filter);
});

// Start dashboard
checkAdminAccess();
// Delete Article
document.getElementById("allPosts").addEventListener("click", async function(event) {
  const button = event.target.closest("button[data-delete-id]");

  if (!button) return;

  const postId = button.dataset.deleteId;

  const confirmDelete = confirm("Are you sure you want to permanently delete this article?");

  if (!confirmDelete) return;

  button.disabled = true;
  button.textContent = "Deleting...";

  const { error } = await supabaseClient
    .from("posts")
    .delete()
    .eq("id", postId);

  if (error) {
    alert("Could not delete Article: " + error.message);
    button.disabled = false;
    button.textContent = "Delete Article";
    return;
  }

  alert("Article deleted successfully!");

  await loadPendingPosts();
  await loadAllPosts();
});
// Archive article
document.getElementById("allPosts").addEventListener("click", async function(event) {
  const button = event.target.closest("button[data-archive-id]");

  if (!button) return;

  const postId = button.dataset.archiveId;

  const confirmArchive = confirm("Do you want to archive this article?");

  if (!confirmArchive) return;

  button.disabled = true;
  button.textContent = "Archiving...";

  const { error } = await supabaseClient
    .from("posts")
    .update({ archived: true })
    .eq("id", postId);

  if (error) {
    alert("Could not archive article: " + error.message);
    button.disabled = false;
    button.textContent = "Archive article";
    return;
  }

  alert("Article archived successfully!");

  await loadPendingPosts();
  await loadAllPosts();
});
// Restore archived article
document.getElementById("allPosts").addEventListener("click", async function(event) {
  const button = event.target.closest("button[data-restore-id]");

  if (!button) return;

  const postId = button.dataset.restoreId;

  if (!confirm("Do you want to restore this article?")) return;

  button.disabled = true;
  button.textContent = "Restoring...";

  const { error } = await supabaseClient
    .from("posts")
    .update({ archived: false })
    .eq("id", postId);

  if (error) {
    alert("Could not restore article: " + error.message);
    button.disabled = false;
    button.textContent = "Restore Article";
    return;
  }

  alert("Article restored successfully!");

  await loadAllPosts();
  await loadPendingPosts();
});
