require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.static('public'));
app.use(express.json());

const PORT = 3000;

app.get('/api/user', async (req, res) => {
  try {
    const userRes = await axios.get('https://randomuser.me/api/');
    const user = userRes.data.results[0];
    if (!user) throw new Error('No user data returned');

    const userData = {
      firstName: user.name.first,
      lastName: user.name.last,
      gender: user.gender,
      age: user.dob.age,
      dob: user.dob.date,
      picture: user.picture.large,
      city: user.location.city,
      country: user.location.country,
      address: `${user.location.street.name}, ${user.location.street.number}`
    };

    let countryData = {};
    let currencyCode = '';
    try {
      const countryRes = await axios.get(
        `https://restcountries.com/v3.1/name/${userData.country}?fullText=true`
      );
      const country = countryRes.data[0];

      currencyCode = Object.keys(country.currencies || {})[0] || 'N/A';

      countryData = {
        name: country.name.common,
        capital: country.capital ? country.capital[0] : 'N/A',
        languages: country.languages ? Object.values(country.languages).join(', ') : 'N/A',
        currency: currencyCode,
        flag: country.flags.svg
      };
    } catch (err) {
      console.error("Country API error:", err.message);
      countryData = { name: userData.country, capital: 'N/A', languages: 'N/A', currency: 'N/A', flag: '' };
    }

    let exchangeRates = {};
    if (currencyCode && currencyCode !== 'N/A') {
      try {
        const rateRes = await axios.get(
          `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${currencyCode}`
        );
        exchangeRates = {
          USD: rateRes.data.conversion_rates.USD,
          KZT: rateRes.data.conversion_rates.KZT
        };
      } catch (err) {
        console.error("Exchange API error:", err.message);
        exchangeRates = { USD: 'N/A', KZT: 'N/A' };
      }
    }

    let news = [];
    try {
      const newsRes = await axios.get(
        `https://newsapi.org/v2/everything?q=${userData.country}&language=en&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`
      );
      news = newsRes.data.articles.map(article => ({
        title: article.title,
        description: article.description,
        image: article.urlToImage,
        url: article.url
      }));
    } catch (err) {
      console.error("News API error:", err.message);
    }

    res.json({ user: userData, country: countryData, exchangeRates, news });

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
