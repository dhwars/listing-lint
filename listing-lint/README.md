# Listing Lint

Check Etsy listing titles and tags for problems, one at a time or in bulk from a CSV file.
Runs entirely in your browser: no account, no installation, no uploads. English and Turkish.

## Use it

Download this repository and open `index.html` in a current browser.

- **One listing:** enter the title and comma-separated tags.
- **Many listings:** choose a CSV file with `TITLE` and `TAGS` columns.

## What it checks

| Check | Level |
| --- | --- |
| Title is empty or longer than 140 characters | Error |
| Title contains a character that is not allowed, such as an emoji | Error |
| `%`, `:`, `&` or `+` appears more than once in the title | Error |
| More than 13 tags | Error |
| Fewer than 13 tags | Warning |
| Tag is longer than 20 characters | Error |
| Tag contains a character that is not allowed | Error |
| Tag starts with an apostrophe or a hyphen | Error |
| Tag is repeated | Warning |

These rules can change. If Etsy accepts something this tool rejects, or the other way around, please open an issue.
The tool does not predict search ranking or sales.

## Development

There are no dependencies and no build step. The checks are in `checker.js` and the interface is in `app.js`.
Open `tests.html` in a browser to run the tests. Please add a test when you change a check.

## Türkçe

Etsy ilanlarının başlık ve etiketlerini kontrol eder. `index.html` dosyasını tarayıcıda açman yeterli.
Verilerin bilgisayarından çıkmaz.

## License

[MIT](LICENSE)

Etsy is a trademark of Etsy, Inc. This project is not affiliated with or endorsed by Etsy.
