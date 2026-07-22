// 1. Paste your free OMDb API key here (get one at https://www.omdbapi.com/apikey.aspx)
const API_KEY = "3f14efa5";
const BASE_URL = "https://www.omdbapi.com/";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const typeFilter = document.getElementById("type-filter");
const resultsHeading = document.getElementById("results-heading");
const resultsGrid = document.getElementById("results");
const modalOverlay = document.getElementById("modal-overlay");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

// 2. When the form is submitted, run a search instead of reloading the page
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (query) {
    searchMovies(query, typeFilter.value);
  }
});

// 3. Ask OMDb for every movie/show matching the typed title
async function searchMovies(query, type) {
  resultsHeading.textContent = `Searching for "${query}"...`;
  resultsGrid.innerHTML = "";

  const params = new URLSearchParams({ apikey: API_KEY, s: query });
  if (type) params.append("type", type);

  try {
    const response = await fetch(`${BASE_URL}?${params}`);
    const data = await response.json();

    if (data.Response === "False") {
      resultsHeading.textContent = `No results for "${query}"`;
      resultsGrid.innerHTML = `<p class="status-message">${data.Error}</p>`;
      return;
    }

    resultsHeading.textContent = `Search results for "${query}"`;
    renderResults(data.Search);
  } catch (error) {
    resultsHeading.textContent = "Something went wrong";
    resultsGrid.innerHTML = `<p class="status-message">Check your internet connection or API key.</p>`;
  }
}

// 4. Turn the list of movies into result cards on the page
function renderResults(movies) {
  resultsGrid.innerHTML = movies
    .map(
      (movie) => `
        <div class="movie-card" data-id="${movie.imdbID}">
          <img src="${posterOrPlaceholder(movie.Poster)}" alt="${movie.Title}">
          <div class="info">
            <h3>${movie.Title}</h3>
            <div class="meta">${movie.Year} · ${movie.Type}</div>
          </div>
        </div>
      `
    )
    .join("");

  // Clicking a card opens the detail view for that movie
  document.querySelectorAll(".movie-card").forEach((card) => {
    card.addEventListener("click", () => showMovieDetails(card.dataset.id));
  });
}

// 5. Fetch full details for one movie and show them in the modal
async function showMovieDetails(imdbID) {
  const params = new URLSearchParams({ apikey: API_KEY, i: imdbID, plot: "full" });
  const response = await fetch(`${BASE_URL}?${params}`);
  const movie = await response.json();

  modalBody.innerHTML = `
    <img src="${posterOrPlaceholder(movie.Poster)}" alt="${movie.Title}">
    <div class="details">
      <h2>${movie.Title} (${movie.Year})</h2>
      <p><strong>Genre:</strong> ${movie.Genre}</p>
      <p><strong>Director:</strong> ${movie.Director}</p>
      <p><strong>Actors:</strong> ${movie.Actors}</p>
      <p><strong>IMDb Rating:</strong> ⭐ ${movie.imdbRating}</p>
      <p>${movie.Plot}</p>
    </div>
  `;
  modalOverlay.classList.remove("hidden");
}

function posterOrPlaceholder(poster) {
  return poster && poster !== "N/A" ? poster : "https://via.placeholder.com/220x320?text=No+Image";
}

// 6. Closing the modal (via the × button or clicking outside it)
modalClose.addEventListener("click", () => modalOverlay.classList.add("hidden"));
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) modalOverlay.classList.add("hidden");
});
