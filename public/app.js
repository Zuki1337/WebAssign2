console.log("app.js loaded");

document.getElementById('loadUser').addEventListener('click', async () => {
  console.log("Button clicked");

  const content = document.getElementById('content');
  content.innerHTML = '<p>Loading data...</p>';

  try {
    const res = await fetch('/api/user');
    const data = await res.json();

    if (data.error) {
      content.innerHTML = `<p>Error: ${data.error}</p>`;
      return;
    }

    content.innerHTML = `
      <h2>User Profile</h2>
      <img src="${data.user.picture}" width="120" alt="Profile Picture">
      <p><b>Name:</b> ${data.user.firstName} ${data.user.lastName}</p>
      <p><b>Gender:</b> ${data.user.gender}</p>
      <p><b>Age:</b> ${data.user.age}</p>
      <p><b>DOB:</b> ${new Date(data.user.dob).toDateString()}</p>
      <p><b>Address:</b> ${data.user.address}, ${data.user.city}, ${data.user.country}</p>

      <h2>Country Info</h2>
      ${data.country.flag ? `<img src="${data.country.flag}" width="120">` : ''}
      <p><b>Capital:</b> ${data.country.capital}</p>
      <p><b>Languages:</b> ${data.country.languages}</p>
      <p><b>Currency:</b> ${data.country.currency}</p>

      <h2>Exchange Rates</h2>
      <p>1 ${data.country.currency} = ${data.exchangeRates.USD} USD</p>
      <p>1 ${data.country.currency} = ${data.exchangeRates.KZT} KZT</p>

      <h2>News</h2>
      ${data.news.length > 0 
        ? data.news.map(n => `
            <div class="news-card">
              <h4>${n.title}</h4>
              ${n.image ? `<img src="${n.image}" width="200">` : ''}
              <p>${n.description || ''}</p>
              <a href="${n.url}" target="_blank">Read more</a>
            </div>
          `).join('')
        : '<p>No news available</p>'
      }
    `;
  } catch (err) {
    console.error("Frontend fetch error:", err);
    content.innerHTML = '<p>Error loading data.</p>';
  }
});
