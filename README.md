 The Film Shelf — Movie Tracker

 Project Overview

The Film Shelf is a personal movie-tracking website. It lets users keep a collection of films, record viewing details, and organize movies into useful lists.

Project Files

- `index.html` — contains the page structure, navigation, movie form, starter movie data, and the page elements.
- `style.css` — contains the visual styling and responsive layout for the website.
- `script.js` — contains the movie-tracker functionality, including rendering movie cards, searching and filtering the saved collection, sorting, adding and removing movies, marking movies as watched, favorites, copying movie links, and switching between light and dark themes.
- `README.md` — explains the project and how to run and use it.

Features

- View the movie collection.
- Search the saved collection by movie title and other movie details.
- Filter the collection to show all films, watched films, films to watch, or favorites.
- Sort movies by title, rating, or year.
- Add a movie with details such as title, year, release date, genre, rating, runtime, cast, poster, movie link, and review.
- Mark a movie as watched or move it back to the watchlist.
- Add or remove favorites.
- Remove movies from the collection.
- Copy a movie link.
- Switch between dark mode and light mode.
- Save the movie collection and theme preference in the browser using `localStorage`.
How to Run the Project

1. Extract all four files into the same folder.
2. Open the folder in Visual Studio Code, or another code editor.
3. Open `index.html` in a browser. For local development, you can use the Live Server extension in Visual Studio Code.
4. Use the navigation, search, filters, sorting controls, and **Add movie** button to manage the collection.

Keep `index.html`, `style.css`, and `script.js` in the same folder because the HTML file loads the CSS and JavaScript files by their filenames.

 How Movie Data Is Stored

The project uses a JavaScript movie object for each film. Movie records include fields such as:

- `id`
- `title`
- `year`
- `date`
- `genre`
- `rating`
- `runtime`
- `actors`
- `poster`
- `link`
- `review`
- `watched`
- `watchedDate`
- `favorite`

The collection is saved in the browser's `localStorage` under the key `your-movie-tracker-movies-v1`. This means saved movies are stored in the browser on the device being used.



 Notes

* index.html: Contains the structure and content of the Movie Tracker website.

* script.js: Handles the website’s functionality, including adding, searching, filtering, and managing movies.

* style.css: Controls the website’s design, layout, colors, and light/dark modes.
