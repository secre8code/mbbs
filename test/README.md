# Meraki institute finder

The MBBS state-based institute finder uses `api.php` to read institute data from the
MariaDB `data` table in `meraki_data_app`. The BDS and B.Sc. Nursing directories and
state-based lookups use the MCC NEET UG 2025 profile listings bundled in
`bds-data.js` (92 records) and `bsc-nursing-data.js` (15 records), with links to official
institute profiles. Check the MCC website for current institute details before applying.
Serve this folder through Apache/PHP; opening `home.html` directly from the file system
will not run the MBBS API.

## Local setup with XAMPP

1. Copy this folder into XAMPP's `htdocs` directory.
2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. In phpMyAdmin, make sure the `meraki_data_app` database contains the `data` table
   with the institute columns `uni_state`, `uni_listing`, `uni_id`, `uni_prog`,
   `uni_web`, `uni_affiliating`, `uni_seats`, `uni_fees`, and `uni_contacts`.
4. Open `http://localhost/<folder-name>/` (or `home.html` directly). The folder
   homepage redirects to the course and institute finder.

The PHP runtime serving the API must have the `pdo_mysql` extension enabled.
The API defaults to `localhost:3306`, database `meraki_data_app`, user `root`,
and a blank password for local XAMPP. This separate database avoids replacing
any pre-existing `meraki_data` database. For other environments, configure the
PHP process with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.
Do not use the local default credentials on a public server.

The MBBS All India category links continue to use the existing static institute
dataset; its state-based lookup and institute details are read from MariaDB. The
directory supports MBBS categories and the MCC BDS and B.Sc. Nursing profile listings.
