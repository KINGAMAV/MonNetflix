// REMPLACE PAR TA CLÉ TMDB
const API_KEY = 'TA_CLE_TMDB_ICI'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const searchBtn = document.getElementById('searchBtn');
const movieInput = document.getElementById('movieInput');

searchBtn.addEventListener('click', () => {
    const movieName = movieInput.value;
    if(movieName) fetchMovie(movieName);
});

async function fetchMovie(name) {
    const loader = document.getElementById('loader');
    const content = document.getElementById('movieContent');
    
    loader.classList.remove('hidden');
    content.classList.add('hidden');

    try {
        // 1. Recherche du film pour avoir l'ID
        const searchRes = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(name)}&language=fr-FR`);
        const searchData = await searchRes.json();

        if (searchData.results.length === 0) throw new Error("Film non trouvé");

        const movie = searchData.results[0];
        const movieId = movie.id;

        // 2. Recherche de la vidéo avec l'ID obtenu
        const videoRes = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=en-US`); // Les trailers sont souvent mieux référencés en en-US
        const videoData = await videoRes.json();

        // Trouver la vidéo de type "Trailer" sur YouTube
        const trailer = videoData.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

        if (!trailer) throw new Error("Bande-annonce indisponible");

        displayData(movie, trailer.key);

    } catch (error) {
        alert(error.message);
    } finally {
        loader.classList.add('hidden');
    }
}

function displayData(movie, videoKey) {
    document.getElementById('movieContent').classList.remove('hidden');
    document.getElementById('movieTitle').textContent = movie.title;
    document.getElementById('movieDesc').textContent = movie.overview;
    document.getElementById('moviePoster').src = IMG_URL + movie.poster_path;
    document.getElementById('trailerVideo').src = `https://www.youtube.com/embed/${videoKey}?autoplay=1`;
}