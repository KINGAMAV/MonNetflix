// REMPLACE PAR TA CLÉ TMDB
const API_KEY = 'de1b147327a9df177d7030366638db20'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// Mapping des humeurs vers genres TMDB
const MOOD_TO_GENRES = {
    happy: [35, 10751, 16], // Comedy, Family, Animation
    sad: [18, 10749], // Drama, Romance
    excited: [28, 12, 878], // Action, Adventure, Science Fiction
    romantic: [10749, 35], // Romance, Comedy
    scared: [27, 53], // Horror, Thriller
    thoughtful: [18, 36, 99], // Drama, History, Documentary
    adventurous: [12, 14, 878], // Adventure, Fantasy, Sci-Fi
    relaxed: [10751, 16, 10402] // Family, Animation, Music
};

const MOOD_NAMES = {
    happy: 'Joyeux',
    sad: 'Mélancolique',
    excited: 'Excité',
    romantic: 'Romantique',
    scared: 'Frissons',
    thoughtful: 'Réflexion',
    adventurous: 'Aventure',
    relaxed: 'Détente'
};

let currentResults = [];
let currentMode = 'search';

// Éléments DOM
const searchBtn = document.getElementById('searchBtn');
const movieInput = document.getElementById('movieInput');
const moodBtns = document.querySelectorAll('.mood-btn');
const modeBtns = document.querySelectorAll('.mode-btn');
const backBtn = document.getElementById('backBtn');

// Gestion des modes (recherche / humeur)
modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        currentMode = mode;
        
        // Update active button
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Toggle modes
        if (mode === 'search') {
            document.getElementById('searchMode').classList.remove('hidden');
            document.getElementById('moodMode').classList.add('hidden');
        } else {
            document.getElementById('searchMode').classList.add('hidden');
            document.getElementById('moodMode').classList.remove('hidden');
        }
        
        // Hide results
        hideAllSections();
    });
});

// Recherche classique
searchBtn.addEventListener('click', () => {
    const movieName = movieInput.value.trim();
    if(movieName) searchMovies(movieName);
});

movieInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') {
        const movieName = movieInput.value.trim();
        if(movieName) searchMovies(movieName);
    }
});

// Recherche par humeur
moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mood = btn.dataset.mood;
        searchByMood(mood);
    });
});

// Retour aux résultats
backBtn.addEventListener('click', () => {
    document.getElementById('movieContent').classList.add('hidden');
    document.getElementById('searchResults').classList.remove('hidden');
});

// Fonction de recherche de films
async function searchMovies(name) {
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('searchResults');
    
    hideAllSections();
    loader.classList.remove('hidden');

    try {
        const searchRes = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(name)}&language=fr-FR&page=1`);
        const searchData = await searchRes.json();

        if (searchData.results.length === 0) {
            throw new Error("Aucun film trouvé");
        }

        currentResults = searchData.results.slice(0, 12); // Limiter à 12 résultats
        displaySearchResults(currentResults);

    } catch (error) {
        alert(error.message);
    } finally {
        loader.classList.add('hidden');
    }
}

// Fonction de recherche par humeur
async function searchByMood(mood) {
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('searchResults');
    
    hideAllSections();
    loader.classList.remove('hidden');

    try {
        const genres = MOOD_TO_GENRES[mood].join(',');
        const discoverRes = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=fr-FR&sort_by=popularity.desc&with_genres=${genres}&vote_count.gte=100&page=1`);
        const discoverData = await discoverRes.json();

        if (discoverData.results.length === 0) {
            throw new Error("Aucun film trouvé pour cette humeur");
        }

        currentResults = discoverData.results.slice(0, 12);
        displaySearchResults(currentResults, MOOD_NAMES[mood]);

    } catch (error) {
        alert(error.message);
    } finally {
        loader.classList.add('hidden');
    }
}

// Afficher les résultats de recherche
function displaySearchResults(movies, moodName = null) {
    const resultsSection = document.getElementById('searchResults');
    const resultsGrid = document.getElementById('resultsGrid');
    const resultsTitle = resultsSection.querySelector('h3');
    
    if (moodName) {
        resultsTitle.textContent = `Films pour votre humeur : ${moodName}`;
    } else {
        resultsTitle.textContent = 'Résultats de recherche';
    }
    
    resultsGrid.innerHTML = '';
    
    movies.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.onclick = () => loadMovieDetails(movie.id);
        
        const posterUrl = movie.poster_path 
            ? IMG_URL + movie.poster_path 
            : 'https://via.placeholder.com/500x750?text=Pas+d\'affiche';
        
        const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        
        card.innerHTML = `
            <img src="${posterUrl}" alt="${movie.title}">
            <div class="card-info">
                <h4>${movie.title}</h4>
                <p class="card-meta">
                    <span>⭐ ${rating}</span>
                    <span>${year}</span>
                </p>
            </div>
        `;
        
        resultsGrid.appendChild(card);
    });
    
    resultsSection.classList.remove('hidden');
}

// Charger les détails d'un film et sa bande-annonce
async function loadMovieDetails(movieId) {
    const loader = document.getElementById('loader');
    const content = document.getElementById('movieContent');
    const resultsSection = document.getElementById('searchResults');
    
    resultsSection.classList.add('hidden');
    loader.classList.remove('hidden');

    try {
        // Récupérer les détails du film
        const movieRes = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=fr-FR`);
        const movie = await movieRes.json();

        // Récupérer les vidéos
        const videoRes = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=fr-FR`);
        const videoData = await videoRes.json();

        // Chercher d'abord en français, puis en anglais
        let trailer = videoData.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        
        if (!trailer) {
            const videoResEN = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=en-US`);
            const videoDataEN = await videoResEN.json();
            trailer = videoDataEN.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        }

        if (!trailer) {
            throw new Error("Bande-annonce indisponible pour ce film");
        }

        displayMovieDetails(movie, trailer.key);

    } catch (error) {
        alert(error.message);
        resultsSection.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}

// Afficher les détails du film
function displayMovieDetails(movie, videoKey) {
    const content = document.getElementById('movieContent');
    
    document.getElementById('movieTitle').textContent = movie.title;
    document.getElementById('movieDesc').textContent = movie.overview || 'Aucune description disponible.';
    
    const posterUrl = movie.poster_path 
        ? IMG_URL + movie.poster_path 
        : 'https://via.placeholder.com/500x750?text=Pas+d\'affiche';
    document.getElementById('moviePoster').src = posterUrl;
    
    const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
    const rating = movie.vote_average ? `⭐ ${movie.vote_average.toFixed(1)}/10` : 'Non noté';
    
    document.getElementById('movieYear').textContent = year;
    document.getElementById('movieRating').textContent = rating;
    
    // Afficher les genres
    const genresContainer = document.getElementById('movieGenres');
    genresContainer.innerHTML = '';
    if (movie.genres && movie.genres.length > 0) {
        movie.genres.forEach(genre => {
            const genreTag = document.createElement('span');
            genreTag.className = 'genre-tag';
            genreTag.textContent = genre.name;
            genresContainer.appendChild(genreTag);
        });
    }
    
    document.getElementById('trailerVideo').src = `https://www.youtube.com/embed/${videoKey}?autoplay=1`;
    
    content.classList.remove('hidden');
}

// Masquer toutes les sections
function hideAllSections() {
    document.getElementById('searchResults').classList.add('hidden');
    document.getElementById('movieContent').classList.add('hidden');
}
