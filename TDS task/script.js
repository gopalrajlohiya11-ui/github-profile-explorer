// dots animation for loading
var dotsInterval;

function startDots() {
    var dotsEl = document.getElementById("dots");
    var n = 0;
    dotsInterval = setInterval(function() {
        n++;
        if (n > 3) n = 0;
        dotsEl.textContent = ".".repeat(n);
    }, 400);
}

function stopDots() {
    clearInterval(dotsInterval);
}

// clear the search input when user click X
function clearSearch() {
    document.getElementById("searchInput").value = "";
    document.getElementById("clearBtn").style.display = "none";
    document.getElementById("errorMsg").textContent = "";
    document.getElementById("searchInput").focus();
}

// show the X button only when something is typed
document.getElementById("searchInput").addEventListener("input", function() {
    if (this.value.length > 0) {
        document.getElementById("clearBtn").style.display = "block";
    } else {
        document.getElementById("clearBtn").style.display = "none";
    }
});

function searchUser() {
    var username = document.getElementById("searchInput").value.trim();

    // clear old error 
    document.getElementById("errorMsg").textContent = "";
    document.getElementById("profileCard").style.display = "none";

    if (username == "") {
        document.getElementById("errorMsg").textContent = "Please enter a username!";
        return;
    }

    console.log("searching for: " + username);

    document.getElementById("welcomeBox").style.display = "none";
    document.getElementById("loader").style.display = "block";
    startDots();

    fetch("https://api.github.com/users/" + username)
    .then(function(res) {
        if (res.status == 404) {
            throw new Error("User not found! Check the username.");
        }
        if (res.status == 403) {
            throw new Error("API rate limit reached. Wait a minute and try again.");
        }
        return res.json();
    })
    .then(function(data) {
        console.log(data);
        fillProfile(data);
        getRepos(username);
    })
    .catch(function(err) {
        stopDots();
        document.getElementById("loader").style.display = "none";
        document.getElementById("welcomeBox").style.display = "block";
        document.getElementById("errorMsg").textContent = err.message;
    });
}

function fillProfile(data) {

    document.getElementById("avatar").src = data.avatar_url;
    document.getElementById("fullName").textContent = data.name ? data.name : data.login;
    document.getElementById("loginName").textContent = "@" + data.login;
    document.getElementById("githubLink").href = data.html_url;
    document.getElementById("allReposLink").href = data.html_url + "?tab=repositories";

    // bio 
    document.getElementById("bio").textContent = data.bio || "";

    document.getElementById("repos").textContent = data.public_repos;
    document.getElementById("followers").textContent = data.followers;
    document.getElementById("following").textContent = data.following;

    // join date
    var d = new Date(data.created_at);
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var joined = months[d.getMonth()] + " " + d.getFullYear();
    document.getElementById("joinedDate").textContent = "📅 Joined " + joined;

    // location, company, blog
    if (data.location) {
        document.getElementById("location").textContent = "📍 " + data.location;
    } else {
        document.getElementById("location").textContent = "";
    }

    if (data.company) {
        document.getElementById("company").textContent = "🏢 " + data.company;
    } else {
        document.getElementById("company").textContent = "";
    }

    if (data.blog) {
        document.getElementById("blog").textContent = "🔗 " + data.blog;
    } else {
        document.getElementById("blog").textContent = "";
    }
}

function getRepos(username) {
    fetch("https://api.github.com/users/" + username + "/repos?sort=stars&per_page=6")
    .then(function(res) {
        return res.json();
    })
    .then(function(repos) {
    
        var totalStars = 0;
        for (var i = 0; i < repos.length; i++) {
            totalStars += repos[i].stargazers_count;
        }
        document.getElementById("totalStars").textContent = totalStars;

        findTopLanguage(repos);
        showRepos(repos);

        stopDots();
        document.getElementById("loader").style.display = "none";
        document.getElementById("profileCard").style.display = "block";
    })
    .catch(function() {
       
        stopDots();
        document.getElementById("loader").style.display = "none";
        document.getElementById("profileCard").style.display = "block";
    });
}

// lang in repos
function findTopLanguage(repos) {
    var langs = {};

    for (var i = 0; i < repos.length; i++) {
        var lang = repos[i].language;
        if (lang != null) {
            if (langs[lang]) {
                langs[lang]++;
            } else {
                langs[lang] = 1;
            }
        }
    }

    //highest count
    var topLang = "";
    var highest = 0;
    for (var key in langs) {
        if (langs[key] > highest) {
            highest = langs[key];
            topLang = key;
        }
    }

    if (topLang != "") {
        document.getElementById("topLang").textContent = topLang;
        document.getElementById("langBox").style.display = "block";
    } else {
        document.getElementById("langBox").style.display = "none";
    }
}

function showRepos(repos) {
    var reposList = document.getElementById("reposList");
    reposList.innerHTML = "";

    if (repos.length == 0) {
        reposList.innerHTML = "<p style='color:#8b949e;'>No public repos found.</p>";
        return;
    }

    for (var i = 0; i < repos.length; i++) {
        var repo = repos[i];

        var desc = "No description.";
        if (repo.description) {
            desc = repo.description;
        }

        var lang = repo.language || "N/A";

        var card = document.createElement("div");
        card.className = "repo-card";

        card.innerHTML = '<a href="' + repo.html_url + '" target="_blank">' + repo.name + '</a>'
            + '<p>' + desc + '</p>'
            + '<div class="repo-meta">'
            + '<span>⭐ ' + repo.stargazers_count + '</span>'
            + '<span>🍴 ' + repo.forks_count + '</span>'
            + '<span>🔤 ' + lang + '</span>'
            + '</div>';

        reposList.appendChild(card);
    }
}

//for enter
document.getElementById("searchInput").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        searchUser();
    }
});
