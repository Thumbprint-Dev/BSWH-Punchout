# Baylor Scott & White Health punchout storefront

This is Thumbprint's ModernTheme, branded for Baylor Scott & White Health (BSWH) and set up for
punchout from BSWH's procurement system.

- **Four51 Git File Deployment:**
  - Repository: this repo, branch `master`.
  - App Code Folder: `bswh-punchout` (the unique name shown in Four51).
  - Deployment Sub Folder: **blank**. The site lives in `app/`, ModernTheme's layout, which
    deploys the same way the Hertz git sites do on this account. A renamed folder with a
    matching sub folder setting doesn't deploy; Four51 serves the repo root instead.
  - Remove the site's old Code Editor file overrides; they take precedence over this repo's
    files.
- **Brand:** everything Baylor-specific is data, not theme code. Every other file is
  ModernTheme's, unchanged.
  - `app/site.json`: name, logo, favicon, colours (`theme.accent`), hero, square tiles
    (`home.tileRadius: 0`), and `theme.stylesheet` pointing at the brand file.
  - `app/css/brand-bsw.css`: the full brand layer, loaded after `custom.css` through
    `theme.stylesheet`. After merging ModernTheme updates, run
    `python3 tools/brand_overrides.py` to refresh its generated block.
  - `app/css/images/`: the logo, favicon and hero photo.
- **Punchout:** built into ModernTheme (see "Punchout: any site, no fork" in
  `THEME-DEVELOPMENT-NOTES.md`); this repo has no punchout code of its own.
  - Four51 needs a punchout template on the buyer company, and the `PunchoutUser` permission
    on the punchout users' group.
  - The procurement system must open the store in its own window or tab, not inside a frame.
- **Upstream:** ModernTheme is the `upstream` remote. Merge `upstream/master` to pick up theme
  fixes; both repos use `app/`. Since the theme files here are identical to ModernTheme's,
  the site could also run straight from ModernTheme with `site.json`, `brand-bsw.css` and the
  images as Four51 overrides. That move waits until the punchout checks on the live site pass.

---

![](https://github.com/Four51/Four51StorefrontWiki/blob/master/Four51StorefrontLogo.png?raw=true)
# Four51Storefront (formerly AngularJSOrder)
> This repository provides the app code needed for the Four51 Storefront Application

There are three primary goals to making this repository open source.

 1. Gives Four51 customers and dev partners the ability to [Fork](https://guides.github.com/activities/forking/) this repository to make their own custom apps
 2. Gives Four51 customers and dev partners the power to use Pull Requests to contribute new features to the code
 3. Gives Four51 customers and dev partners the power to use [Issues](https://guides.github.com/features/issues/) to have control over the development road map to the application

![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/header.png?raw=true)

## Important Resources
[AngularJS](https://docs.angularjs.org/api/) (The JavaScript framework)<br />
[Bootstrap CSS](http://getbootstrap.com/css/) (The css guide for the responsive design)<br />
[UI Bootstrap](http://angular-ui.github.io/bootstrap/#/top) (Tools used throughout the application) 
[Four51 Storefront Wiki](http://wiki.four51.com) (Description of Four51 resources)<br />

## Installation

This code base does require the existence of a Four51 Storefront app to run.

 1. Create a new [Fork](https://guides.github.com/activities/forking/) of this repository
 2. Log on to: [http://www.four51.com/ui/logon.aspx](http://www.four51.com/ui/logon.aspx)
 3. Navigate to the Admin tab
 4. Click Get File Deployment<br />![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/deployment.PNG?raw=true)<br />(*please submit a case with four51 if this is not available*)
 5. Click New Git Repository...
   * Enter the Repository URL (*eg. https://github.com/yourusername/AngularJS.git*)
   * Name the App Code Folder (*this is what will appear in the application drop-down list*)
   * Set "app" as the Deployment Sub Folder in Repository<br />![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/deployemnt_settings.PNG?raw=true)<br />
 6. Click the "Save" button
 7. Click the newly added App Code Folder<br />![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/newly_created.PNG?raw=true)<br />
 8. Click the "Pull Repository" button
 9. Click the "Deploy Commit" on the top most commit in the list<br />![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/deploy.PNG?raw=true)<br />
 10. Assign the newly added app to your 2.0 application<br />![](https://github.com/Four51/Four51StorefrontWiki/blob/master/img/assign.PNG?raw=true)

## Tips
 * Four51 developers recommend [WebStorm](https://www.jetbrains.com/webstorm/specials/webstorm/webstorm.html?&gclid=CPOpi-GE2M4CFYQAaQodLgsDXg&gclsrc=aw.ds.ds&dclid=CPjjleGE2M4CFVNsAQodrnMEMQ) for developing within a repository
 * Four51 developers recommend [SourceTree](https://www.sourcetreeapp.com/) for managing commits
 * The js/routing.js file contains the basic road map to the app
 * The js/directives/product.js contains a listing of directives used on the product list and product detail pages
 * In general do not manipulate the js/services.  Instead update the js/controllers for custom business logic
 * All Custom Solution modules should be placed in the lib/oc directory

## Basic Contribution Steps

Four51 has made this repository open to the public which allows Four51 customers and dev partners to have the ability to effect the roadmap of the project by submitting code via GitHub's Pull Request functionality.  If you are interested in contributing code, please see the list of open Issues, or submit your Pull Request with your new functionality.  Below are some basic steps to follow if you wish to have your code reviewed by Four51.

 1. Create a new [Fork](https://guides.github.com/activities/forking/) of this repository
 2. Clone the new Fork locally
 3. Make updates and test your code
 4. Pull Request from your Branch to the Master
 5. Four51 will review the Pull Request and collaborate
 6. After new code is Merged Four51 will deploy the new code when appropriate
