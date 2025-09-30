const fs = require("fs-extra");
const csv = require("csv-parser");
const path = require("path");

const results = [];
const templateDir = path.join(__dirname, "template");
const buildDir = path.join(__dirname, "build");

// Clean old build
fs.removeSync(buildDir);
fs.ensureDirSync(buildDir);

fs.createReadStream("websites.csv")
  .pipe(csv())
  .on("data", (data) => results.push(data))
  .on("end", () => {
    results.forEach((site) => {
      const siteDir = path.join(buildDir, site.domain);

      // Copy template to new site
      fs.copySync(templateDir, siteDir);

      // === Update Contact.js ===
      const contactPath = path.join(siteDir, "src", "Contact.js");
      let contactContent = fs.readFileSync(contactPath, "utf-8");

      contactContent = contactContent
        .replace(/__PHONE__/g, site.phone)
        .replace(/__ADDRESS__/g, site.address);

      fs.writeFileSync(contactPath, contactContent);

      // === Update Hero.js ===
      const heroPath = path.join(siteDir, "src", "Hero.js");
      let heroContent = fs.readFileSync(heroPath, "utf-8");

      heroContent = heroContent
        .replace(/__TITLE__/g, site.title)
        .replace(/__DOMAIN__/g, site.domain)
        .replace(/__DESCRIPTION__/g, site.description);

      fs.writeFileSync(heroPath, heroContent);

      console.log(`✅ Website generated: ${site.domain}`);
    });
  });
