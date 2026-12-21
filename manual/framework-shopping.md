# framework-shopping

## Introduction

This is a roundup of full stack JavaScript web frameworks at the end of 2026, made to choose the one factor2's site builds on. It states the values we hold, which are opinionated, and those values motivate a search of the field and an evaluation of what the search finds.

factor2 has no site yet. cold3's site has run on Nuxt since cold3 began, early in 2024, and deploys to Cloudflare Workers. So we are a team with a new product choosing fresh, and also a team deciding whether to leave the framework it knows. Staying, on the current version of that framework, is a candidate like any other, and it gets the same evaluation.

The search covers a particular slice of the field: open source frameworks that take a site from the page to the server, in JavaScript, and deploy it to serverless hosting at more than one company. A framework that runs well only on its maker's cloud is outside the slice, however good it is there.

We judge a framework mostly by what it's like to live with. Any competitive framework, used well, can give a person a fast and pleasant site. They differ in what they ask of the team that builds on them: how much there is to learn and hold in mind, how quickly a change shows on screen, how often an upgrade breaks what worked, and how much of our code would come along if we left. Published accounts from teams that changed frameworks weigh the same things, and so do nearly three years of work on cold3.

We also plan to use whichever framework we choose lightly. Our application logic lives in plain JavaScript files, and the framework is a thin layer on top that calls down into them, as the style guide's section on factoring describes. So for each candidate we ask how much it does, and also how easy it is to keep at arm's length. A framework can be involved by default and still easy to stay away from, and another can look small and resist being used as a thin layer.

Each value below is named for a quality we want, and its section says what that quality gives us and how we'd recognize it in a candidate. The values come from two places: how teams out in the world evaluate frameworks this year, which we researched first, and what we learned building cold3.

### Where it came out

We set out to choose one framework and are carrying two forward: **Nuxt, with Pinia**, and **TanStack Start, with React and a small store of our own**. The rest of this document is how we got there, in the order we worked.

- **We stated values,** the sections that follow, and what the site has to be: universally rendered throughout, with pages that hold a snapshot and never keep a connection open, as `start2.md` describes.
- **We searched the field** and took seven frameworks into the evaluation, with the rest listed further down and the reason each was left out.
- **We scaffolded each one,** built it for Cloudflare Workers and ran it there.
- **We built the same small site in each, in passes:** a counter, then counters with names, each written by an agent that saw only its own scaffold, and then cleaned up with all of them in view. The scaffolding notes hold what each pass showed.
- **We set candidates aside as we learned,** each with its reasons and what would reopen it, in the last part of this document: Next.js, Solid 2, Astro, SvelteKit, React Router, and TanStack Start with Solid. Two store libraries, Zustand and TanStack Query, were tried and not taken.

Two go forward, and not one, because the question still open between them is the one a counter can't answer. Nuxt did everything we asked with the least code, on a framework and an interface library whose crowds are steady and small. TanStack Start did it nearly as plainly, on React, whose modules are the largest ecosystem there is. Whether that ecosystem is worth what React costs shows only in the challenges that lean on other people's modules: components, sharing cards and a sign-in through another site. So both take those challenges, and a deploy, and the choice between them comes after.

### Two years from now

Websites age badly. Take almost any site that is five years old, whatever it was built from and however good the choices looked at the time. Nobody on the team wants to touch it. A small change in one place breaks something in another. The people who knew its stack have moved on, and hiring for it is hard. When that site needs real work, the team usually finds that the faster and safer path is to start over.

Starting over has a particular meaning. The team carries across whatever plain code it can, scaffolds a new project on the current version of a framework, and grows it from Hello World, watching the warnings, the build and the speed at each step, until it does everything the old site did. What came across was the list of what the site has to do for the people who use it, and some JavaScript. That is a second build of the same product, and factor2 is one: it is the second build of cold3.

A car is totaled when repairing it costs more than the car is worth. A repair of $1,500 on a car worth $1,000 doesn't get made, however sound the rest of the car is. Software totals the same way. A migration is nearly always possible, and the question is whether it costs more than building again. Across twenty years of the web, it very often has: a move to a framework's next major version, to another host, or to a replacement for one central module turns out to be dearer than a fresh start. Everyone praises loose coupling, and few sites have it when the day comes.

The waste of throwing a site away is the smaller cost. The same complexity and coupling that totaled it were there all along, and the team paid for them in every sprint, in changes that took longer and broke more than they should have.

So we hold each candidate up to one concrete picture. Two years from now we change something large: the framework itself, or the host we deploy to, or one of the major modules inside the site, like the store for shared state or the library of components. We want the framework with which each of those is a set of edits, and the car is still worth repairing. The published accounts suggest that is within reach. Lovable moved a large site from one framework to another a group of routes at a time, as the section on flexibility tells, and its engineer called an earlier all-at-once rewrite "one of my big professional regrets". A good choice now makes it less likely we'll need to start over, and makes it cheaper if we do. The values below are different views of that one aim.

### General use case

We evaluate each framework against one kind of site: a standard social media website, simple and secure, in the manner of Twitter, Tumblr or Pinterest. A person signs up, signs in, comes back, and keeps what they made there.

Such a site has users, content and a feed. A user proves who they are in one of several ways, secures the account in ways they choose, and stays signed in between visits. They write posts and upload pictures and other media, and the site shows posts in a feed. Permissions are granular: a user manages their own content and decides whether each thing is public or visible only to certain other users, and staff administer the users.

It is a destination where people have identities and their data persists, and the whole site is ours to build. The section on comprehensive frameworks says which other kinds of site a framework may have been made for instead.

We keep the use case this general. Designing the accounts, the permissions and the feed is beyond this exploration, which only has to hold them in mind: a candidate has to be a good place to build all of that.

### Principal modules

A framework is assembled from other people's modules, and a new project on one installs hundreds of them. A handful of those are the big parts. If the framework were a car with its hood up, they are what a person would point at: the engine, the transmission, the air conditioning. We call them the *principal modules*. The field has no settled word for them, and writing about frameworks says building blocks or foundations. A new project's `package.json` names most of them, and some arrive only as dependencies of the framework itself.

They come in kinds:

- **The pipeline** turns our source into what ships: the bundler, the compilers, and the processing of styles. Vite, Rollup and its successor Rolldown, esbuild, webpack, Turbopack and PostCSS are examples.
- **The front end** is what a page is written in and built from: the interface library, like Vue, React or Svelte, with its router, its store for shared state, its library of components and its styling.
- **The runtime** is what answers a request on the server: the server engine and the HTTP layer beneath it.
- **The host adapter** stands between a framework and a host, and turns what the framework builds into what that host runs. When the framework's own makers write it, it is part of the framework. When someone else writes it, because the framework was made for a different host, it is a principal module in the fullest sense: a separate project, with its own maintainers, versions and gaps, that every deploy depends on.

In cold3's site, on Nuxt, the principal modules are Vue, Vue Router, Pinia and Tailwind on the front end, Vite in the pipeline, and Nitro and h3 in the runtime. Its host adapter is a preset inside Nitro, so it comes from the framework's own team.

Next.js on Cloudflare shows the other case, twice over. OpenNext is an independent project that takes the output of a Next.js build and converts it for hosts other than the one Next.js was made for. vinext, from Cloudflare, goes further and doesn't use that build at all: it is a plugin for Vite that reimplements the Next.js API, so a Next.js application builds without Next.js's own build. Cloudflare's documentation now recommends vinext for new projects and says it "is in beta", and keeps OpenNext for applications that can't yet move. A site on either depends on a second team keeping pace with the framework, and with vinext it runs on a reimplementation of that framework by a company other than its makers.

A principal module is a project of its own. It has its own maintainers, its own funding, its own roadmap and its own major versions, and several frameworks often share one: Nitro is the server engine under Nuxt and, in whole or in part, under others. So a framework can look settled at its surface while a part beneath it is brand new, or is about to change a great deal. A framework can also fall behind one of its own parts. cold3's notes on its packages record this: its HTTP layer, its bundler and its router each held at an old major version because Nuxt hadn't yet taken the new one. A fresh Nuxt scaffold in December 2026 brings Vite 8 and Vue Router 5, so two of those holds have since lifted, and the third, on the HTTP layer, waits for Nuxt 5. A site in that position waits either way. The old version of the part may stop getting fixes, since its maintainers point everyone to the new one, and when the framework does move, the site moves with it, through whatever the part changed.

So when we scaffold each candidate, we record its principal modules of each kind: which they are, the version the framework brings, how old that version is, whether a newer major exists that the framework hasn't taken, whether any is a pre-release, and who maintains it. `pnpm sem` reports much of this for whatever is installed. Each value below applies to the principal modules as it does to the framework, since a site depends on them just as much.

## Design values

### Simple

A simple framework is one that general knowledge is enough to repair. The [KISS principle](https://en.wikipedia.org/wiki/KISS_principle) is credited to Kelly Johnson, lead engineer at Lockheed's Skunk Works, which built the U-2 and the SR-71 Blackbird. The story told of him is that he handed his design engineers a handful of tools and told them that the jet they were designing had to be repairable "by an average mechanic in the field under combat conditions with only these tools". We ask the same of a framework. When a site built on it breaks, someone who knows JavaScript, HTTP and the browser should be able to find the fault and fix it, by reading the code in front of them, without training particular to that framework.

A framework like that fits in one head. David Heinemeier Hansson described Rails 7 as [the one person framework](https://world.hey.com/dhh/the-one-person-framework-711e6318), a toolkit with which "a single individual" can build a modern application a business could stand on, and he named the means *conceptual compression*: the framework takes on details so that its user needn't hold them. His earlier essay, [The Majestic Monolith](https://signalvnoise.com/svn3/the-majestic-monolith/), asks for a system "understandable and changeable by individuals, not teams". That is our measure of size. One person, or one agent in one session, should be able to hold the whole of how a page gets from our code to a browser. It is also why so much of the web still runs on PHP twenty years on: a club, a nonprofit or a town office has one volunteer and no budgeted team, and one person can hand a PHP site to the next.

Teams ask for this more than for anything else. In the State of JS 2025 survey, developers wrote in their own words what troubled them about full stack frameworks, and cognitive overload led the list with 462 mentions, with too much magic and bloat further down it. The teams that published accounts of changing frameworks wanted what Railway called "an explicit model", where a reader can open a page's code and say what it does and where it runs, and Inngest wanted "clear conventions" for the same reason. What they got for it was the ordinary work going faster: Inngest's first local page load went from over ten seconds to two or three.

A simple design also lasts. When a framework's central pattern is plain enough, its makers seldom need to replace it with a different one a few years later. The section on settled frameworks, below, takes up what happens when they do.

A framework that isn't simple tends to grow a profession around it. People name their trade by it, a React developer where another would say web developer, and around it come courses, certificates, a conference each year and well-known figures who speak there. We hold none of that against a candidate, and good frameworks have all of it. It does tell us how much there is to learn, and a framework that takes a career to master asks more of a small team than the site's users will ever see returned. That cost was always real. For years it passed as expertise, and now that agents do much of the reading and writing, it shows up as tokens, time and mistakes, and teams have begun to count it.

Simplicity is also something we choose, inside whichever framework we pick. A stack gathers parts that feel like baseline requirements and are ceremony, and GraphQL is our example. For years a common kind of tutorial has been the long video that builds a whole database-driven site in one sitting, usually a list of things to do, and a great many of them put GraphQL in the data stack. A list of things to do gains nothing from it. The video includes it so that the learner leaves having met it, since so much of the industry uses it and a course without it would feel incomplete. The learner then sees it in every tutorial and concludes that a site needs it. The same part arrives in working products another way: a capable new developer joins a team whose site has done without it for years, has just learned it, hears it praised, and adds it to solve a small problem it doesn't solve. The field's name for that is resume-driven development. GraphQL came out of Facebook, where many teams and many kinds of client read the same data, and Hansson's essay on the monolith has the line for borrowing it elsewhere: "The patterns that make sense for organizations orders of magnitude larger than yours, are often the exact opposite ones that'll make sense for you."

So part of how we get a simple site is by leaving out what it doesn't need, and candidates differ in how well they take that. One is at ease in a small configuration, with each larger piece something we add when we want it. Another is built around having everything, and declining a piece means working against its defaults from then on. That difference belongs to the next value, flexibility, and it decides how simple a site on that framework can stay.

Simple is a comparison among the candidates. None of them is simple outright, since universal rendering alone is a real mechanism, and we aren't going back to writing HTML by hand. Some of what a framework does for us without being asked is worth having: imports it resolves itself, and a server render where a page's call to our own API becomes a plain function call. So we ask of each candidate whether what it adds is something we use, and whether we can explain it. We look at how many ideas of its own we need to build a small thing, whether we can say of each line where it runs, and whether a failure points at its cause.

### Flexible

A flexible framework lets us take its power in parts. We want a powerful one: people expect a great deal of a site now, and the patterns behind what they expect are hard to build alone. Flexible is about who stays in control while we use that power. With a flexible framework we choose how much of it to use, piece by piece. We can take its routing and its server render and leave its way of handling secrets, its data layer or its components, and what we leave out doesn't break what we took. Used small, without the extras its tutorials add, it is still being used as its makers intended.

A flexible framework is also a good neighbor. A site is built from several systems, each with a job: the package manager, the bundler, the host's own tools and runtime, and the modules we bring. A flexible framework does its job among them and uses the versions of things that are current. An inflexible one arrives as the center of the project and expects the others to arrange themselves around it. Then it quarrels with them, and with its own modules too, holding one back at an old major version until the framework itself is ready to move. cold3's notes on its packages record several held that way. Its story of the sharing card is another example: a fix that existed only in a beta of one module, which required a new major version of another, so that one upgrade became three.

The measure of flexibility is how much of our code stays ours. Every line that calls a framework's own API, uses its special file names or follows a pattern only it understands is a line that belongs to the framework, and a framework that mandates its way for each new need takes a little more of the application each time. When Lovable moved its site, with about 400 routes, from one framework to another, the team first gathered shared code into a folder that depended on neither, and by the end the code particular to the old framework was 3% of the codebase. They ran both frameworks side by side behind a proxy and moved one group of routes at a time. Railway's first step was a change that removed the old framework's own image, head and router modules, and only then did they swap the framework beneath. Both moves were possible because of how much plain code there was to carry over.

Teams in the survey named this from the other side. In State of JS 2025, lock-in drew 107 mentions among the troubles with full stack frameworks, and too opinionated and lack of flexibility drew 73 and 66. Several of the published accounts turn on a framework that had one kind of application in mind. Railway passed over a newer router because it "leans heavily into server-first patterns, and our product is intentionally client-driven", and SingleStore wrote that "our application is different from the types of applications Next.js is designed for". A framework's opinions are part of its value, since they are decisions we don't have to make. What matters is what happens when we disagree with one: whether there is a supported way to do it differently, or only a fight.

A flexible framework also keeps the choice open, which is the picture the introduction ends on: how much of a site is plain JavaScript decides whether a change of framework is a set of edits or a second build. Daniel Roe, who leads Nuxt's core team, wrote in the survey's conclusion that with agents a project can now migrate easily, and that framework authors "can't count on inertia". We'd rather choose a framework that doesn't count on it.

Flexibility is partly the framework's and partly ours. Most frameworks leave more room than their tutorials use, and whichever we choose, we'll use it with intent: taking the power that is simple and efficient, and keeping our logic in files the framework never sees. So of each candidate we ask what it does when used that way: how it behaves when we decline a piece of it, how much it insists on owning, and how it gets along with pnpm, the host's tools and the current versions of what sits beside it.

cold3's use of Auth.js shows both what this takes and what it costs. Auth.js presents itself as a complete system for signing users in, and used as intended it takes over: it sets several cookies of its own, keeps its own session, and by default signs a person out after 30 days. We wanted one thing from it, the exchange with another site by which a person proves they control an account there. So cold3 runs only the library's core, inside one endpoint, never reads its session, and cuts that session's life to a minute. That works, and it uses the library against its makers' intent. The first attempts failed, for more than a year a whole second site existed only to host the library, and the arrangement that finally worked isn't in its documentation. A flexible module would have offered the one piece on its own. The values also trade against each other here: in the framework that library was first written for, the same flow may take minutes, and then popularity has bought what flexibility didn't offer.

### Modern

A modern framework gives a person the web of this decade, and is itself built from the JavaScript of this decade. The value has those two sides, what the user feels and what the engineering is made of, and we want both.

The person using the site doesn't care what we built it from. They notice whether it has the features they came for, and they notice how it feels. On a modern site the first page arrives already rendered, so there is something to read at once, and after that a click changes the page in place, without a trip to the server and back and a blank moment between. A form answers as they type. This is what the last twenty years of the web made possible, and people can tell a site that has it from one where every click costs a few hundred milliseconds. An older stack like PHP is simple partly because it came before all this, and we want the simplicity without giving up what came after.

Modern machinery used badly feels worse than none, and people can tell that too. A page loads as an empty frame, and over most of a second its parts snap into place one after another, each waiting on a request of its own, the layout shifting as they land. The pieces are all current, and the page is slower to use than a plain one a server sent whole. So we look for a framework whose ordinary path gets this right: the server renders the page with its data already in it, the browser takes over without doing the work again, and the framework sends only the script that page needs. In State of JS 2025, performance, server rendering and hydration were each on the list of what troubled developers about full stack frameworks, with 95, 92 and 38 mentions, so the field itself counts this unsolved in places.

On the engineering side, modern means the framework and what it installs are written in present-day JavaScript, by people who knew where it would run. That is ES modules throughout, the web's standard APIs like `fetch`, `Request` and `Response` in place of Node's older ones, and a server side written with a serverless runtime in mind as an ordinary target. Our briefing on portability tells why the date matters. A module written ten years ago, when Node was new and a server was a long-lived machine with a disk, may load only as CommonJS and reach for things a worker doesn't have, and each one a framework carries is a place a deploy can fail.

A new project shows most of this at once. A modern framework's Hello World installs without warnings and builds without errors, brings a tree of packages small enough to read through, with few CommonJS modules left in it, and starts and rebuilds in well under a second on a current machine. Speed here is also a clue to the rest. Once a loop is quick, a difference of half a second doesn't matter to how we work, but when one candidate builds a small site for a worker in half a minute and another takes two, the slower one is usually carrying more age or more machinery, and that's worth finding. The teams that published accounts of changing frameworks named the dev loop more often than anything about how their sites ran: Railway's builds had passed ten minutes, and Lovable's dev server took 70 seconds and 8 GB of memory to start on the old framework and 10 seconds and 1.5 GB on the new one.

Modern means current, and we don't take it to mean newest. A framework can use this year's JavaScript and still be several years proven, and a later section, on maturity, pulls the other way on purpose. Where the two meet is a framework that has kept up: it adopted the standards as they settled and dropped the older ways once it could.

### Popular

A popular framework puts us in a crowd, and a crowd protects the people in it. When many teams build on the same thing, someone else has usually met our problem first, reported it, and seen it fixed before we arrive. The error message we search for has answers. The way we want to do a thing is the way the first tutorial does it. This benefit comes from outside the framework, from the people around it, so it can make a framework that scores worse on our other values the safer choice, and we weigh it for that reason.

Popularity thins out quickly as a project moves away from the framework's core. A framework is the most used thing in its own ecosystem, and its principal modules, with the others a real site needs around them, like a sign-in library or a maker of sharing cards, are each used one or two orders of magnitude less. Under the most popular framework, a module two steps down still has a large community. Under a framework ten times smaller, the same two steps arrive at a module with tens of thousands of downloads a week, a handful of maintainers, and too few users for anyone to be sure a bug gets noticed, let alone fixed. A principal module also inherits the scale of what it serves: Pinia will never have Zustand's numbers, because Vue is smaller than React. So we look at a candidate's popularity where we'd actually stand, among the modules we'd depend on, and `pnpm sem` already reports weekly downloads for whatever we install.

The same thinning happens where a framework meets a host. The most popular framework on the third most popular host is still a big crowd. A smaller framework on that host is a small one, and a problem there turns up a couple of search results and an open pull request. It works the other way as well: a framework's numbers say little about how many of its users deploy where we do. Pluslide, which runs on Cloudflare, left the most used framework of all, writing that "if you are not on Vercel, you are a second-class citizen". So we ask of each candidate how many people run it on our host, and who maintains the piece that connects the two.

Configuration thins the crowd a third way. Many frameworks can be set up to render in several different ways, and only one of those is what most of its users choose. A very popular framework configured in a way few of its users pick can leave us in a smaller crowd than a less popular framework used the way nearly everyone uses it. We want universal rendering, as the challenges below describe it, so for each candidate we ask whether that is its mainstream configuration or a side road.

A crowd also brings selection. For any need, a larger ecosystem offers more modules to choose among, and React's is the largest: there are more sign-in libraries for it, and more sets of well-made controls with light and dark modes, than for any other. Having several to choose from matters when we apply the tests in our briefing on portability, since most of the modules offered for a job fail one of them.

Popularity matters to an agent the way it matters to a person, up to a point. Claude has read more code, more questions and more answers for a widely used framework than for a niche one, and the writing on choosing a framework in 2026 counts that as a criterion, alongside the size of the pool of people to hire. Two things temper it. The advantage levels off: past the point where there is enough written about a framework to work in it fluently, more adds little, much as a developer who has read twenty books on a subject isn't four times as able as one who has read five. And nobody has published a measurement. The pieces we read argue from the volume of training data, and none reports a controlled comparison of agents working in different frameworks. A popular framework with a long history also carries its older generations into that training, as the section on settled frameworks describes.

Popular isn't the same as liked. In State of JS 2025 the most used full stack framework lost satisfaction as it gained use, and the survey put a 39% gap between it and the leader on satisfaction, which was a smaller framework. Followed alone, this value would have us build on the largest framework and rent a server for it, in the deep middle of the mainstream, and we don't intend that. We count popularity as protection, and ask of each candidate whether its crowd is large enough, in the places we'd be standing, to protect us.

### Funded

A funded framework has people who work on it full time, and a dependable way to pay them. A web framework is never finished. Browsers change, hosts move their platforms forward, standards settle and shift, people buy new devices, and researchers find vulnerabilities, sometimes severe ones that need a fix within hours. Keeping up is a full-time job for a team, from a handful of people on a smaller framework to hundreds across a large one. So of each candidate we ask who does that work as their job, and who pays them.

The answers in the field fall into a few kinds, and each has a way of failing.

- **Sponsorship.** Companies and individuals donate, through a collective or a sponsors page. It keeps a project independent and seldom pays salaries. ESLint, which most JavaScript projects have used, wrote in December 2026 that volunteers do most of its work and that its sponsorships bring in about $8,600 a month against the $20,000 it needs to pay its team for the work it has planned. Solid's sponsor funds, by the project's own account, go to domains, events and community work.
- **A startup around the project.** The core team raises money and works heads down for the length of its runway. If the company finds no business before the money ends, the project is as popular as ever and its makers are back to evenings and weekends. Rome, a toolchain with wide interest and venture funding, ended that way: its company laid off every employee, and the maintainers carried the code on as a fork under a new name.
- **Employment at a platform company.** A host hires the team. This is now the common outcome: the team behind Nuxt joined Vercel in July 2025, Cloudflare acquired the team behind Astro in January 2026, and in June 2026 Cloudflare acquired VoidZero, the company behind Vite, the bundler under nearly every candidate here. Vite's announcement says it stays MIT licensed and vendor-agnostic, led by the same people, and Cloudflare put $1 million into a fund for maintainers independent of both companies. The pay is steady and the people are full time. What it costs is the subject of the next section.
- **A foundation with several paying members.** React moved to a foundation of its own under the Linux Foundation in February 2026, with eight founding companies, among them Meta, Microsoft, Amazon and Vercel. No one member's decision ends the funding.

The strongest position is a mix, where more than one party pays and the project could lose any one of them. The browser engine in Chrome shows how far that can go: it began as KDE's KHTML, Apple developed it for years as WebKit, Google took it up and later forked it, and Microsoft now ships it and contributes to it. Whether a company is involved matters less than whether a single company is. People who study open source have a measure for this. The CHAOSS project's *elephant factor* is the smallest number of companies whose employees account for half of a project's commits, and a project where that number is one depends on that one company. It can be read from a repository's history, and we can read it for each candidate.

Funded doesn't mean rich. A small framework with a small team that has what it needs, and has had it for years, is funded. A large one living on the last of an investment round isn't.

### Sovereign

A sovereign framework answers to the people who use it, wherever they host. Its roadmap serves them all, it runs as well on one company's cloud as on another's, and no single decision made outside the project can redirect it or end it. We want to build on a framework like that, because a framework steers every site built on it.

Sovereignty is rarely lost in a single stroke. A platform company hires the few most influential people on a project, then a few more of its most productive, and funds them as a team. The license stays open, the repository stays public, and anyone could still fork it. But the framework is large and needs constant upkeep, and soon the employees of one company do all of that upkeep. From then on, two things can happen that a community of independent maintainers would have prevented. The company can turn the roadmap toward its own commercial offering, and the maintainers, whose pay comes from that company, can't refuse. Or priorities shift and the company moves the team to other work, and the project is abandoned in a day, where independent maintainers come and go one at a time. After Netlify acquired Gatsby, both of Gatsby's founders had left within months.

Platform companies know this is the fear, and they answer it in writing. When the Nuxt team joined Vercel, the announcement committed that Nuxt and its server layer would stay independent, under the MIT license, with a public roadmap and open governance, and Cloudflare committed the same for Astro. Those commitments are worth having and worth reading closely for what they don't cover: none of them binds where the paid engineers spend their days. A foundation goes further, since it moves the name and the decisions out of any one company. React's new foundation separates its board, which handles money, from technical direction, which a council outside the foundation is still working out.

A right to fork isn't sovereignty unless someone could use it. When the company behind Rome wound down, the maintainers had the code, under an open license, and still had to start over under a new name, because they held no access to the package's name on npm, its editor extension or its community's chat. So we ask who holds a project's keys: who can publish its package, who owns its name and its domain, and what its governance document says happens when a maintainer leaves.

For a site, the plainest sign of sovereignty is how a framework treats hosts. In State of JS 2025, one host, by name, drew 57 mentions among the troubles with full stack frameworks, beside the counts for lock-in and deployment that other sections give. For years Next.js had no formal contract with any platform but its maker's, and a separate project, OpenNext, had to work out its build output from outside to run it anywhere else. In March 2026 Next.js shipped a stable adapter interface designed together with OpenNext, Cloudflare, Netlify, Google Cloud and AWS, which is a move toward sovereignty made under pressure from its users. Of each candidate we ask the same things: whether the project itself builds and tests for each host or leaves that to outsiders, and whether a new version works on our host the day it's released or months after.

Money decides much of this, which is why this value sits beside the last. A project grows popular, its core contributors want to work on it for a living, and investors ask how it will become a business that keeps its customers. An honest answer is hard to find, and the easy one is to make the free tool the entrance to a paid service. Our briefing on portability tells one such story from our own stack: the library behind our OAuth flow passed to another team, which keeps it patched for security and builds its own product forward, and that team has since been acquired by a host. The far end of that road is a service that holds something a site can't afford to lose, like its users' identities, and we don't build on one of those at any price.

A company behind a framework isn't the problem. We can't build only on software nobody pays for, as the section on funding says, and what protects us is balance: several companies, in competition, each holding a part. If one host employs the people behind half of these projects and a rival employs the people behind the other half, each is held in check by the other. The thing to stay out of is the fenced field of a single provider, where the framework, the tools and the host all belong to one company. Google's Firebase is the plain example of that, a platform that was proprietary from the start.

These are the companies invested in serverless hosting for JavaScript, and what each holds in this field, as of December 2026.

| Company | Its serverless product | What it holds |
|---|---|---|
| Cloudflare | Workers | Astro's team; VoidZero, the makers of Vite, Vitest and Rolldown; Hono's author as an employee; vinext |
| Vercel | Vercel Functions | Next.js and Turbopack; the team behind Nuxt and Nitro; part of Svelte's team; the team behind Auth.js; the file tracer and the card renderer cold3 uses |
| Netlify | Netlify Functions | Gatsby; a sponsor of TanStack and Solid |
| Amazon | Lambda and Amplify | no framework, and its own SDKs |
| Google | Firebase App Hosting and Cloud Run | Angular |
| Microsoft | Azure Functions | TypeScript, Playwright, and GitHub and npm themselves |
| Deno | Deno Deploy | the Deno runtime and Fresh |
| Shopify | Oxygen, for its own stores | the team behind React Router and Remix |

The frameworks we evaluated are spread across them. Next.js and Nuxt are with Vercel, Astro is with Cloudflare, React Router is with Shopify, and TanStack Start and Solid are independent, with several of these hosts sponsoring each at once. The holdings also cross: Vite, now Cloudflare's, is the bundler under Nuxt, which is Vercel's, so neither company can turn its piece against the other without hurting its own. The arrangement to watch for is one company holding a framework, the bundler beneath it and the host it runs on, all together. Next.js on Vercel is that, and since June 2026 so is Astro on Cloudflare.

Any framework may come to this in time. So we look for the ones farthest from it today: a project with balanced governance, more than one employer among its maintainers, the money it needs without a debt to a single patron, and each host treated as a first-class target. And we keep watching after we choose.

### Compatible

A compatible framework sits at a level above the host it runs on and beside the modules it runs with, so that either can change and the site stays as it was. Sovereignty is about who decides for a framework and flexibility is about how much of our code is ours, and compatibility is the mechanics: how many places the framework runs, how many things it works with, and how little there is to redo when one of them changes.

JavaScript is the most compatible language a site can be written in. A site in Ruby has a server, a virtual server, and a short list of managed hosts to choose among. A site in JavaScript has all of those and a wide range of serverless clouds besides. A framework can keep that breadth or narrow it. Some run on many hosts, some on a few, and some are built for one. A server we rent is the easy case, since anything that runs on Node runs on any of them. We deploy to serverless, where there is no such guarantee: each host has a runtime of its own, with its own limits and its own way of receiving a build, so a framework is compatible with each one specifically or not at all. We'll almost certainly deploy to Cloudflare Workers, and a framework that runs well there and on several other serverless hosts is worth more to us than one that runs well there alone.

The test is a move. Take a working site on one host and deploy it to another, staying on the same framework, and count what changes: the lines of code, the settings, and the small problems nobody knew to look for. The best answer is nothing. The worst is close to scaffolding the site again, because the framework we thought we'd built on was tied to the host all along. The ties are seldom in the pages. They are in how the project was first scaffolded, in the settings file, in how code reads a secret or a stored value, and in the services of the host that a feature came to lean on. cold3's sharing card is an example: its cache has a worker call itself through its host's network, and none of that would move.

Frameworks reach many hosts by a layer between their build and each host, called an adapter or a preset, and the quality of that layer is most of what we're judging. It matters who writes it and when it's ready. Pluslide, on Cloudflare, depended on an adapter kept by people outside the framework's own team, and wrote that it kept them from taking new versions of the framework as they came out. Beneath the adapters there is now a standard to build on. The group once called WinterCG became a technical committee at Ecma, WinterTC, and in December 2025 it published ECMA-429, the *Minimum common web API*: the set of web APIs that server runtimes like Node, Deno and Cloudflare Workers agree to share. A framework whose server side keeps to that set has little for an adapter to do, and it is the same common base our briefing on portability has our own code stand on.

Compatibility is also with the principal modules and the other popular ones a site is made of. We ask what it takes to bring the current version of something like Tailwind into a candidate, how tightly the two are joined once it's in, and what happens later when we want a new major version of one and not yet of the other. The pattern to look at is the wrapper. Many general modules reach a framework through a second package written for that framework, and the wrapper is where they couple: it can lag behind either side, and a site can't move one without it. cold3's store for shared state arrives through such a wrapper, at a version before 1.0 that we pin exactly. Its styling arrives the other way, through a plugin for the bundler, which any framework on that bundler could use unchanged. A module joined at a lower, shared level like that comes along when the framework changes, and a framework that takes its modules that way lets us change each on its own schedule.

In State of JS 2025, deployment drew 99 mentions among the troubles with full stack frameworks, so the field doesn't count this solved. In the evaluation we can measure it directly, by building the same small site with a candidate for two hosts and reading the difference between them.

### Comprehensive

A comprehensive framework is meant for a whole site with real users. It covers the path from a person's first request to our server code and back: many routes, pages rendered for whoever is signed in, endpoints that hold secrets, cookies and sessions, forms, uploads, and the pages for when something goes wrong. Its documentation treats those as the main road, and a team building a destination site finds itself doing what the framework's makers expected.

Every framework was invented by someone who knew the earlier ones and still thought the world needed another, and the problem that person had says what the framework is best at. So we ask of each candidate what it was made to solve. Many say so plainly. Astro's documentation says it is for "content-driven websites like blogs, marketing, and e-commerce", and sets itself apart from frameworks made for web applications like a signed-in dashboard or an inbox. Svelte's first announcement, in 2016, opens on one complaint, "We're shipping too much code to our users", and its answer was a compiler that leaves no framework behind in the page; its creator worked at a newspaper then, and SvelteKit, the framework for "robust, performant web applications", came years later, built on top. Hono calls itself "a small, simple, and ultrafast web framework built on Web Standards" and lists web APIs, proxies and edge applications among its uses before it reaches a full stack application. TanStack Start describes itself as "a full-stack React framework powered by TanStack Router", a framework grown from a router. None of these origins is a fault. Each tells us which uses the makers had in front of them and tested first.

Some common uses are a mismatch for a site like ours. One is the brochure: an agency builds a separate, small site for each client or each campaign, with a few features and no accounts, and it lives for a season. The talk of the Jamstack described that business well. Another is the piece inside something larger: a team at a big organization adds one feature or one section to a sprawling web property that other teams in other offices run, or drops one interactive graphic into an article page, and the piece has to keep out of the way of everything around it. A framework made for either can still build a whole site, and a mismatch is a question to ask and not a disqualification. We ask how far our use is from the one its makers had in mind, and how much of what we need is on its main road.

Mismatch runs in both directions. The teams that published accounts of leaving a framework were mostly leaving one built for a different kind of site than theirs. Railway's dashboard is "overwhelmingly client-side" and the framework leaned toward the server. Inngest, a small team where most engineers do several jobs, wrote that its framework "optimizes for a specific workflow—dedicated frontend teams". SingleStore's portal never used the rendering features the framework was built around. Each had chosen a capable, popular framework, and each still paid for the distance between what it was for and what they were making.

A related habit of modern frameworks we don't count against any of them: they assume a component wants isolation. A component's styles are scoped to it by default, for instance, where the first idea of CSS was that one rule in one file restyles a whole site. Isolation serves the piece inside something larger, and a site that is all ours would often prefer to set a thing once for everything. In practice that has taken a little extra configuration and nothing worse, and a framework with no isolation at all would be an odd, old one.

In the evaluation we check this by building. The challenges later in this document are parts of a real site, a sign-in through another site and a sharing card among them, and for each candidate we note whether its documentation covers the task as an ordinary thing or leaves it to a recipe from the community.

### Mature

A mature framework is finished enough to rely on, widely enough used to be safe, and still current. There are several ways to miss: arriving before a framework is finished, arriving after it has aged, and choosing one that is finished and admired and never grows up.

Before maturity, a framework isn't finished. Its version is below 1.0 or only just past it, its interfaces still move between releases, its documentation has gaps, and large changes meant to settle it are still under development, due sometime in the next year. Few teams have run it in production for long, so the ways it fails are mostly still unknown, and whoever builds on it finds them. The teams that moved to newer frameworks said so in their accounts. Railway listed the immaturity of its new tools among the trade-offs it accepted. Lovable's new build needed 17 bundler plugins of its own, and during the rollout the site went down for 11 minutes when it crossed a memory limit nobody had measured. Inngest passed over one candidate because of the gap between its first and second major versions. The State of JS survey left one much-requested framework out of its 2025 edition because it was still in beta when the survey opened.

After maturity, a framework ages. It carries its history: an older bundler, an older module format, and a second way of doing each thing kept so that old projects still run. A Next.js project scaffolded a few years ago and still building with webpack is an example. Next.js 16 made a new bundler the default in October 2025, and a project with a custom webpack setup now has to opt out of it to build at all. An aging framework's documentation describes two generations, its community spends its effort on migration, and the teams that maintain sites on it do so while looking elsewhere. The survey found this of the most used framework, which lost satisfaction as it gained use.

Dan McKinley's essay [Choose Boring Technology](https://mcfunley.com/choose-boring-technology) is the usual argument for the stretch between those two. A team has a small supply of what he calls innovation tokens, about three, and anything new and little understood spends one, so a team should spend them on what makes its product different and build the rest from technology whose failures are well known. A web framework isn't where we want to spend one. The essay's critics add the other half: a boring technology that has stopped improving costs a token too, since the team pays to stay on it.

The third way to miss is the hardest to see coming. The field is open again: satisfaction with the long-time leader has fallen, and a generation of newer frameworks has arrived, several of them loved by the people who use them. Suppose one of those is truly good. Its makers had our complaints and our values and did excellent work, it scores well on nearly everything in this document, and it has just become mature enough to trust. Choosing it is a bet that it keeps growing: that in a year more hosts support it officially, many more teams run it and find its bugs before we do, and enough is written about it that the next coding models know it well. An established framework has all of that already. The risk is that the growth never comes. The framework stays celebrated and small, indefinitely, the hosts that had it on their list never make it a first-class target, and we are left where the section on popularity says a small crowd leaves us.

Being loved doesn't predict being adopted. In the State of JS surveys one interface library has had the highest satisfaction of any for five years running, and about a tenth of respondents use it. In the same years another framework went, in the survey's words, "from virtually unknown to serious contender". Both were admired early, and one crossed over. Geoffrey Moore's book *Crossing the Chasm* is the standard account of that gap, between the enthusiasts who adopt a technology because it is good and the majority who adopt it because others have.

No measure settles which side of the gap a framework will end on, and some of this is judgment. We can still make it a judgment we could be wrong about in a checkable way. We judge a candidate at the size it is today, and ask whether we'd still choose it if it never grew; when the answer leans on growth, we say that we're making a bet. We read its direction as well as its size: weekly downloads over the past two years, its share in each year's survey, how many hosts document it as a supported target, which companies run it in production and have written about it, and how many people from how many employers maintain it. And we write down, when we choose, what we expect those to be a year on, so that a later session can look.

So of each candidate we ask how long it has been past 1.0, how long its current major line has been out, who runs it in production at scale and has written about it, and whether its principal modules are themselves released versions. The section on modern frameworks asks whether it has kept up, and the two together describe the stretch we want.

### Durable

A durable framework holds still under a site that is being worked on, and a site built on it keeps while nobody is working on it. Like maturity, it can be missed on either side. Churn comes first, while a framework is growing fast, and rot comes after, when a site has stood too long.

Churn is change arriving faster than a team can take it in. A young framework can be sound at every release and still be transforming from one release to the next, sometimes at its surface and often just beneath, in its principal modules. When the server engine under a framework reworks its interface, the framework's next major version is built on the new one, and every site on that framework then has careful work to do: reading what changed, editing, and testing again, deploys included, since the runtime is where the change was. cold3's nearly three years on Nuxt were on this side. In that time Nuxt went from version 3 to 4, version 3 reached the end of its support in July 2026, and version 5 is expected on new major versions of both its server engine and its HTTP layer. Teams in general feel it: in State of JS 2025, breaking changes drew 115 mentions among the troubles with full stack frameworks, and five of the six published accounts of changing frameworks named churn or the burden of upgrades.

Rot is what happens to a site left alone. Picture a team that builds on a framework for six months and then sets the project aside for twelve. Then the site needs changes, and someone opens it again. The code hasn't changed and everything around it has. Its packages have released new versions, and some have stopped being maintained; one analysis of npm counted more than a fifth of the 50,000 most used packages as deprecated, once it included those whose repositories nobody tends. The runtime it targets has reached the end of its support. Researchers have found vulnerabilities, like the severe one in React's server components at the end of 2025, and the shelved site has had them the whole time. And the framework has moved to a new major version and, after a while, stopped fixing the old one. Those support windows are published and they differ. Next.js supports a major version until two years after its release. Nuxt commits to at least six months after the following major arrives.

A durable site installs and builds on the first try after that year, runs as it did, and takes an afternoon to bring current. Simplicity is the best protection on both sides, since every package a site doesn't have is one that can neither churn nor rot. A lockfile helps, because it pins the whole tree to versions that worked. And a platform can be designed for this. Cloudflare gives each worker a compatibility date and commits to supporting old dates indefinitely, so the runtime keeps behaving for a deployed worker as it did on that date however far the platform has moved. We'd like a framework to treat us as well: changes that break arrive rarely, announced, with a tool that makes the edits, and the previous version gets security fixes for long enough to plan around.

So of each candidate we ask how often it has released a major version, how long it supports one, what the upgrade between its last two was like for the people who made it, how many packages a new project installs, and what its principal modules have planned. cold3 is our own measurement. It has been at rest, and `pnpm sem` reports how far each of its packages has fallen behind.

### Settled

A settled framework has decided how its code is written. There is one way to write a component and a page, the documentation teaches that way, and the community has finished moving to it. What unsettles a framework is a *generational transformation*: its makers replace the central way of writing code with a different one, and everything written the old way becomes the previous generation.

Nearly every framework has been through one. Vue 3, in 2020, brought the Composition API beside the Options API that every Vue developer knew. Vue's documentation still teaches both, and has switches at the top of its sidebar, labeled API Preference, that rewrite every example on the site from one to the other. React 16.8, in 2019, brought Hooks, with which a plain function could do what had taken a class component. Svelte 5 replaced the way a component declares what is reactive with a new set of markers it calls runes. Next.js has two routers, an older one and a newer one built on a different model of where code runs. A candidate that hasn't had such a change is usually too young to have needed one yet.

Each of these arrives the same way. The makers explain that the old pattern had real problems, that it was brittle or didn't scale to large applications, and that the new one fixes them. They promise the old way will keep working. React's announcement called Hooks "100% backwards-compatible" and said "there are no plans to remove classes from React", and Vue's documentation says of deprecating the Options API, "we do not have any plan to do so". And they promise not to do it again. Evan You, who created Vue, said at a conference in 2023 that "the first mistake that we made was that there were too many small breaking changes", and Vue's maintainers now plan to spread changes across releases. The promises have mostly been kept in the letter. Classes still run in React, and its documentation now says of them, "we don't recommend using them in new code".

The cost falls on everyone but the makers. A business with a working site hears from its developers that the coming year needs several sprints to move to the new pattern, and none of that work serves a customer. Developers who paid for a course or a certificate go back for another, which suits the schools that sell them. And from then on two generations sit side by side in tutorials, in answers to old questions, in working codebases, and in what every coding agent learned from. A reader dropped into such a project, person or agent, has to work out which generation they are in before they can read it. Lovable reported its agents giving advice that mixed three major versions of its old framework, and a maintainer in the Angular community, writing in its favor, still called the incompatible eras in the training data "a real tax".

A new pattern also gets used more than it's needed, because it is the newest and hardest thing a developer has learned and so the first thing they reach for. React's own documentation pushes back on this for one of its Hooks. Its page titled *You Might Not Need an Effect* opens, "Effects are an escape hatch from the React paradigm", and lists the common cases where a plain calculation during rendering does the job. Much of an interface is a template filled from data, and needs none of the newer machinery. Whichever framework we choose, we use its patterns where they earn their place, which is the section on simplicity again.

A transformation that is over can be forgiven. If a framework changed its central pattern some years ago, got the new one right, and its documentation, its ecosystem and its new projects all use that one pattern now, then the present is what we judge, and a new project can ignore the old generation. What we watch for is a transformation under way or coming: documentation that shows everything two ways, a new project that still asks which style we want, a roadmap that announces a new model, or a principal module about to split its own examples in two. That last is the easiest to miss, since a settled framework can sit on a part that isn't.

## Additional concerns

These are questions that cut across the values. Each stands on its own, and they are in no order.

### TypeScript's role

factor2 is written in JavaScript, and we want to know what each candidate expects. None will forbid TypeScript, which is everywhere now: in State of JS 2025, 40% of respondents wrote all of their code in it, with no JavaScript files at all, and the survey expects that share to become a majority. So the question runs the other way, how well a candidate takes a project that doesn't use it. We expect to find each one at a level like these.

- **Indifferent.** The framework works the same either way, its scaffolder asks which we want, and its documentation shows both. Projects in the world are split about evenly. Some frameworks at this level are themselves written in JavaScript: SvelteKit's maintainers moved its source from TypeScript back to JavaScript, with types written in comments, before its 1.0.
- **Intended.** JavaScript works, and TypeScript is what the makers had in mind. The documentation and nearly every example are in TypeScript, and the features the framework is proudest of, like a router that knows every route's parameters, pay off only with it. A JavaScript project here has stepped out of the mainstream, with what the section on popularity says follows: fewer people have met our errors, and less of what a coding agent learned applies.
- **Required.** The framework can't reasonably be used without it.

Scaffolding each candidate gave a first reading, which the scaffolding notes record in full.

| Candidate | At the scaffolder | Builds as plain JavaScript |
|---|---|---|
| SvelteKit | asks; TypeScript is the default, and plain JavaScript is an answer | yes, as scaffolded |
| Next.js | asks; TypeScript is the default, and plain JavaScript is an answer | yes, as scaffolded |
| Solid 2 | asks, and plain JavaScript is an answer | yes, as scaffolded |
| Nuxt | doesn't ask; the template is TypeScript | yes, after renaming one file and deleting one |
| Astro | doesn't ask; the template is TypeScript | yes, after deleting one file |
| React Router | doesn't ask; the template is TypeScript | yes, after converting six files |
| TanStack Start | doesn't ask; the template is TypeScript | yes, though it writes one generated TypeScript file back into the source folder |

So none of the seven requires TypeScript. Three are indifferent at the door, and four intend it, with TanStack Start, whose typed routes are its proudest feature, the furthest along that way. We scaffold and evaluate in plain JavaScript wherever a candidate allows it: factor2 is JavaScript, tests are how we confirm that things work, and an agent pays in tokens for every extra file, check and error message. We also don't use the middle road of types written in comments, since it would put a second job on comments that our style guide already gives one.

A candidate's level shows in a few places: whether its scaffolder offers JavaScript, whether its documentation can show its examples that way, what language its own source is in, and which of its features stop working without types.

There is a real case for types in the framework's layer, and we should weigh it fairly. Three of the six teams that published accounts of changing frameworks named typed routing among what they wanted. And writers on agents argue that a build which checks types gives an agent errors it can act on before anything runs, a second loop of feedback beside the tests. Our style guide answers the same need another way, with guards that check a function's inputs while it runs, against the actual data of the call. The two aren't rivals. Types check how code fits together before it runs, and guards check the values when it does.

There is also ground between the two languages. JavaScript with types written in comments is still plain JavaScript, and the TypeScript compiler will check it. Frameworks generate types for a JavaScript project anyway: cold3's site is JavaScript and has a `tsconfig.json` and the compiler among its packages, because Nuxt writes type definitions for its own use and for the editor. And the runtimes have moved toward the middle. Node now runs a TypeScript file directly by stripping its types out, stable since Node 24.12, provided the file uses only syntax that can be erased.

If the framework we choose is at the second or third level, our working answer is that the line between the two languages falls where the line between the framework and icarus already is. icarus stays JavaScript, as does ergo beneath it. The framework's layer, the pages, components and endpoints we keep thin on purpose, is written the way the framework intends, in TypeScript if that is its mainstream, and imports icarus as it would any JavaScript package. A TypeScript project can import JavaScript, and the bundler removes the types before anything ships, so nothing changes at runtime. What we'd want to find out in a spike is how that import reads from the TypeScript side: whether icarus's functions arrive untyped and the checker complains, and whether a small file of declarations, or comments in icarus, would be worth having. Our formatter and linter both read TypeScript already.

### What an agent writes by default

Claude writes most of factor2's code, and an agent writes like what it has read. For any framework or templating language, what it has read is what people typically write there. So a candidate brings its own possibilities and also the habits of everyone who has used it.

Picture two templating languages, one more complex than the other. Suppose we can use either in a simple, expressive way, and the more complex one wins on other grounds. It might be the right choice. But if the code written in it across the world is mostly elaborate, an agent's first draft in it will lean elaborate too, with state where a calculation would do, a wrapper where none is needed, and patterns brought in because they are usual. Then we pull each component back to simple, one at a time, in review, and pay for it in attention and tokens every day. A language whose typical code is plain doesn't charge that.

There is some evidence this happens, and no measurement. Lovable and Pluslide both reported agents giving advice from the wrong generation of a framework. A writer in the Angular community noted that an agent "will write things the old way" and nothing warns you. React's page on Effects it says you might not need is, in effect, its own documentation correcting what is typical. None of the writing we found reports a controlled comparison of what agents produce in different frameworks.

We have counterweights whichever we choose. The style guide states what we want, the linter enforces part of it, and the code already in the repository is the strongest influence of all, since an agent matches the text in front of it. And we can look. In each candidate, a session with a plain description of the components and the counter, and our style guide, writes a first draft, and we read what arrived that nobody asked for. One draft is a single sample, and we treat it as a hint.

### The simple pattern inside a powerful toolset

cold3 teaches a method as well as a result. Its site uses a powerful framework in a small way, and much of getting there was learning which of the framework's offerings to leave alone. Some of what a framework's guide teaches first, right after getting started, turned out in our experience to be where the trouble was. cold3's stores are the example: they fetch and hold data with a store, a flag that says whether the data has loaded, and one line that waits on the server and doesn't wait in the browser. They use none of the framework's composables for fetching data or sharing state. That shape came from a good deal of study and several refactors, and the essay in cold3's store for data a server render may or may not need tells what was tried first.

So a few lines of our own JavaScript made layers of the framework's ceremony unnecessary, and what remained was short, and plain enough to read. We want that in whichever framework we choose: the capability, with as much clarity and as little machinery as we can manage.

This shapes how we judge a challenge.

- **A first draft is not the measure.** An agent asked to build something in a stack writes what that stack's users usually write. That shows us the stack's default, which matters, since it is what we'd keep pulling away from. It doesn't show how simple the stack can be made.
- **Each candidate gets the same effort.** The framework cold3 runs on has had years of ours spent working it into this shape, so it looks good to us. Another candidate, given the same work, might look as good or better. So for each one we look for its own small pattern: which of its features to decline, and what few lines of ours would replace them. We don't hide what cold3 taught us when we work on its framework, and we don't treat cold3's pattern as finished either: the same search may find a better one there, or show that part of the old one was wrong.
- **We record both.** The default draft, the simple version, and how far apart they are. A framework that takes the simple version gracefully scores well. One where the simple version is a fight, or leaves us far from what its community would recognize, costs us on every later task, as the section on what an agent writes by default describes.

### Where rendering happens

Rendering has swung between the server and the browser, and the candidates sit at different points of that swing, so this cuts across all of them.

Twenty years ago only the server could render. Nobody praised PHP for rendering on the server, since there was no other place to do it. Then browsers grew powerful, and for about a decade the advice was to render everything in the browser: the server sent an empty page and a large script. That left out anything that can't or won't run script, like a crawler, or the service that fetches a preview when a link is pasted into a chat. Universal rendering answered that. The server renders the first page a visitor requests, and the browser renders after that. Now the brochure sites of the newer frameworks present rendering on the server as a selling point again, under names like server-first.

**Why the swing back is partly earned.** The years of rendering in the browser overshot for most sites. The powerful browser was the developer's own. A median phone takes seconds to download and run a megabyte of script, and shows a blank page while it does. Most of the web is content that a person reads once and leaves, and shipping a framework to redraw what a server could have sent as HTML is pure cost there. And around 2021 Google began to count how fast a page appears and how quickly it responds as a factor in search ranking, so a slow page now costs a business visitors directly.

**What universal rendering costs.** The first view is the same either way, since both send finished HTML. The cost comes after, in hydration, the step where the browser attaches behavior to the page the server drew.

- The page's data crosses the wire twice, once as HTML and once embedded as raw data, so that the browser's code can rebuild the page and confirm it matches.
- The code for every component on the page arrives, including the parts that will never change.
- The browser runs all of it on its one main thread, and until it finishes, a button that is drawn may not yet respond, and a slow phone scrolls unevenly.

Google's measures include how quickly a page responds to a tap, so heavy hydration can count against a site. The cost scales with how much script a page ships. For a lean page it is a small fraction of a second, and for a heavy one it can be a second or several on a mid-range phone, by our rough estimate. So server-first beats universal rendering by the amount of unneeded script a site would otherwise send. Its plainest benefit is that it makes sending unneeded script hard.

**What each does on a click.** A server-first site comes in kinds. In Astro, every click loads a new page of HTML from the server, or fetches that HTML in the background and swaps it in. With React's server components, a click asks the server to render the server's parts of the next page and send back a description of them, which React merges into the live page, while parts marked for the browser render there and keep their state. In both, a page that depends on who is signed in means a worker renders on every click.

Universal rendering also calls the server on a click, whenever the next page needs fresh data. Either way it is one round trip. What differs is the work and the payload.

| | Universal rendering | Server-first |
|---|---|---|
| What the worker does | runs the query | runs the query and renders the interface |
| What crosses the wire | the data | the rendered result, which is larger |
| Who pays for the rendering | the person's device | our worker, billed by processor time |
| A page already visited | can show at once from the store, with no request | usually asks the server again, unless cached |

Rendering on a server is also compute that a host sells. The engineering case for server-first stands on its own, and the commercial interest of a framework's owner points the same way, with nothing in the market pulling against it.

**Where that leaves us.** Our site has both visitors. One signs in and moves from post to post for an hour. Another arrives cold from a shared link, reads one post and closes the tab, and everyone is that second visitor before they are the first. The two see the same pages. Universal rendering is already the arrangement that serves both: the server renders for the cold arrival, and the browser takes over for whoever stays. Its weakness shrinks with the size of the first page's script, which is ours to keep small. Choosing server-first route by route is possible in several candidates, but it would mean deciding for each kind of page which visitor matters more, and for a post the answer is both. So we stay with universal rendering.

| Candidate | Universal rendering | |
|---|---|---|
| Nuxt | yes, by default | its documentation uses the term |
| SvelteKit | yes, by default | a client router takes over after the first page, and a single page can switch off its client code |
| React Router | yes, by default | its scaffold's config says `ssr: true` |
| TanStack Start | yes, its main model | server components are optional and experimental |
| Solid 2 | yes | in its full stack template; its simpler templates render in the browser only |
| Next.js | only in its older router | the scaffolder makes the server components kind, and no longer offers the other |
| Astro | no | its client router swaps in HTML from the server, and it has no mode where the browser renders the next page from data |

Astro was kept on the list for a time as the one candidate built the other way, since it is large, well liked, and useful to understand beside the rest. We have since set it aside, for this reason first.

**To measure later.** We have settled this by reasoning, and a measurement would be better. When candidates reach the counter challenge, we fetch a page like a post cold, on a slowed connection, and record the bytes sent, the script run, and how soon the page answers a tap.

### Cloudflare's tooling

Cloudflare is replacing wrangler, the command line tool we use for Workers, with a new one named `cf`. `cf` covers the whole of Cloudflare's platform, has its own config file, `cloudflare.config.ts`, and its own build output folder. It reached 1.0 on December 8, 2026. Cloudflare says it will maintain wrangler for 18 months after that, and its documentation says to use `cf` for new projects and to keep an existing project on the tool it already uses.

**We stay on wrangler, and look again in June 2027.** `cf` is installed on the workstation, with its telemetry off, for exploring, and is not what factor2 builds or deploys with. factor2 is committed to a modern stack, and for now wrangler is that stack. The tool that replaces it is days old, and the frameworks and modules it has to work with are older than it is and haven't caught up.

What decided it was checking each thing we use wrangler for against `cf`.

- Deploying, running a worker locally, generating types, setting a secret, the local variables file and the unit tests in workerd all have an equivalent, most of them under a different name or with a different config.
- **Nuxt has no path.** Nuxt's worker is packaged by Nitro, and `cf` can't deploy Nitro's output. Nitro's support for it is an unmerged draft aimed at Nitro 3.
- **SvelteKit has no path.** `cf` exits saying it doesn't support SvelteKit projects yet.
- **Starting a worker from a script has no path.** Our early warning system does this through a wrangler function that Cloudflare now calls deprecated, and its replacement is marked experimental.
- React Router and TanStack Start are the two frameworks `cf` fully supports today.

Staying on wrangler has consequences for the candidates, since their integrations are on different sides of this change.

- React Router and TanStack Start use Cloudflare's plugin for Vite. Version 2 of that plugin is the new side and no longer reads a wrangler config, so on wrangler we pin version 1, as Cloudflare's own scaffolder does. Version 1 is still published, with no stated end.
- SvelteKit's current Cloudflare adapter is already built on version 2 and writes the new output format. Wrangler says it can't deploy what version 2 builds, and `cf` doesn't take SvelteKit. We packed and ran SvelteKit's worker by pointing wrangler at the adapter's output by hand, which worked and isn't a documented way to deploy. We then installed `cf` on the workstation to test the other way: build with SvelteKit's own command, and hand the finished output to `cf` with its `--prebuilt` option, which skips the step that refuses SvelteKit. `cf workers check --prebuilt` and `cf deploy --prebuilt --dry-run` both accepted it, the second going through a deploy's checks without uploading. So SvelteKit does have a route to Workers this month, and it is through the new tool. cold3 is evidence for the older route too: for a year it ran a small SvelteKit site on Workers, on SvelteKit 2 with version 7 of the same adapter, built with Vite and deployed with `wrangler deploy`, and that was straightforward. The change is in the adapter's newer major versions, which moved to the new side. Choosing SvelteKit would mean using `cf` to deploy, which reopens this decision for that one case. No real deploy has been made this way.
- Nuxt, through Nitro 2, is on wrangler entirely, and nothing changes for it.

### User identity

User identity isn't one of the challenges, because we already know how we'll do it: the way cold3 does. It is here because some frameworks and many modules have plans of their own for it, and a candidate has to let us decline them.

We own our users. No hosted service holds their identities, for the reason our briefing on portability gives: if that provider fails, or prices us out, or drops us, nobody can sign in and nothing we do brings them back. We also don't hand the decisions to a module. Who is signed in, as whom, and what they may do is decided by code we wrote and can read and check, and that code doesn't change when a dependency does.

The mechanism is small. The server sets one cookie, which identifies the browser and nothing else. Which browser is signed in as which user, who that user is and what they can do are rows in our database, read by trusted code in the worker on each request. Signing a person out everywhere is a change to those rows, and it takes effect on the next request from any browser.

We don't use JWTs. A JWT carries its claims and its expiry inside itself, so the server that issued it can't take it back, and it ends on its own clock. For a person in the middle of something, that clock runs out too early and they sign in again, sometimes twice in one flow. For a person who presses sign out everywhere, it runs too late, since a token already issued stays good until it expires. The usual repair is a list on the server of which tokens are still valid, which is the session table the token was supposed to replace. This is an opinion outside the mainstream, many frameworks' own guides reach for JWTs first, and we hold it firmly.

One rule here is absolute, in factor2 as in cold3: **a person stays signed in for as long as the things we don't control allow.** cold3 sets its cookie to expire in 395 days, just under the 400 days at which Chrome caps any cookie, and renews it on every visit. A browser may still end it sooner. Safari can clear a site's cookies and storage after seven days without a visit, and that is beyond our reach. But nothing we chose may shorten it. If a framework, or a module we brought in and could have left out, signs our users out on a schedule of its own, we change that behavior or we don't use it, and there are no exceptions to weigh. Auth.js is the example: its default session lasts 30 days, and cold3 never lets that session decide anything.

So of each candidate we ask what it does about sessions and sign-in by default, and whether we can leave all of it switched off and do the plain thing: set one cookie from the server, and read it at the start of every request.

### sem

`pnpm sem` is the tool we'll lean on most in the evaluation, and it is worth saying what it's for. It asks npm about every module our workspaces declare and writes `sem.yaml`. For each module the report gives the version we declared, the one installed, the newest within our range and the newest of all, each with its date and age, and the module's weekly downloads. It flags a module that is before 1.0, pinned to an exact version, more than a year old, or sitting behind a new major version, and it carries a note we write on each, saying what the module does for us and why we hold it where we do.

A site's code can stay exactly as it is while everything it depends on moves, and the report shows that movement. It tells what our dependencies are and also what is happening to them out in the world: which is in beta, which has gone quiet, which has a new major version waiting, and how many people use each. cold3's sharing cards rest on a module with a few thousand downloads a day, and the report is where that shows. Run again after a month or a year, it is our warning of code rot, and when upgrades tangle, with one module wanting a newer version of a second that a third forbids, which programmers call dependency hell, it is our map through.

In the evaluation we run it in each candidate's fresh project, and it gives us the versions, ages and popularity of what the scaffold brought. One limit to mind: it reads the modules a workspace declares, so a principal module that arrives only as a dependency of the framework isn't in the report unless we look it up or extend the tool.

## Challenges for evaluation

These are the paces we put each candidate through. Research comes first and is cheap: we read about the whole field against the values above, and that narrows it to a short list. Building is dearer, so only the short list gets these. Each is small and chosen because it exercises a great deal, and we build the same ones the same way in every candidate and record the same facts, so the results can sit side by side. They run in this order, each on top of the one before.

### How we weigh what a challenge shows

We look for two things in each candidate, power and simplicity, and we look for them separately. Power is what the stack does for us: a modern behavior that people expect of a site, already built and working. Simplicity is how little of the stack we have to learn, manage and keep from tripping over to get it. The two can pull against each other, and they don't have to. A challenge puts each candidate somewhere on this grid.

| | Simple | Complex |
|---|---|---|
| **Powerful** | The stack does the thing, and we can say how. This is what we're after. | The stack does the thing, behind an API large or opinionated enough that using it is work of its own. |
| **Not powerful** | Nothing is in our way, and nothing is done for us, so we write the feature ourselves. | There is a great deal to manage, and the thing we need still isn't there. |

- **Simplicity can come free with a lack of power.** A stack that offers nothing for a job is easy to read, and then the job is ours to code, test and keep. The counter shows this: where a stack keeps no data for a page the person has left, returning to that page without a request means writing a cache by hand.
- **Power can arrive with complexity that hurts.** A stack that handles a job through machinery we can't see into asks us to trust it, and to learn its rules for the day it surprises us.
- **Neither is an absolute.** We want both. Where a candidate gives only one, we say which, and decide with that in view, and code of our own is a fair answer when it is short and the alternative is a large part we'd use a corner of.

A challenge measures one area of a stack, and a candidate's standing in it isn't its standing overall. A cost in code or in the size of what ships, found here, may be one we can accept for something the challenge doesn't touch. React is the example: it may buy nothing in a test of the store, and still bring the largest ecosystem, so that a later need is met by the module most people use and not by a port of it. The section on popular frameworks says how fast a crowd thins with each step away from the mainstream, and a site that takes two such steps at once, an unusual host and an unusual interface library, stands in a thin place. So the candidates we carry out of a round aren't simply the ones that did best in it. For each cost a challenge finds, we ask whether we could live with it.

We also guard against our own familiarity. cold3 runs on one of the candidates, and a stack we know will look easier than it is. So each candidate's code for a challenge is written without reference to cold3 or to another candidate's version, from the same description, and judged by the same checks.

### Hello World

We scaffold a new project with the candidate's own tool, for Cloudflare Workers, taking the choice most of its users take at each question, and we change nothing. A fresh project already answers much of what the values ask.

- what the scaffolder asked us, like the language and how to render, and what its defaults were
- how many packages it installed, how many of those are still CommonJS, and what warnings the install printed
- its principal modules of each kind, with their versions and ages, from `pnpm sem` and the lockfile
- how many configuration files it wrote, how long they are, and whether we can say what each line is for
- how long the dev server takes to start, and how long a saved change takes to show
- how long a production build takes, what it prints, and how large the client's files and the server's bundle are

### A deploy to Cloudflare Workers

We deploy that Hello World to a subdomain of cold3.cc. Claude prepares the build and the developer deploys, as always. A subdomain keeps each candidate apart from the others and from cold3's own site, which shares the account.

- the steps from a built project to a live address, and how many of them the framework's documentation covers
- which adapter or preset connects the framework to Workers, who maintains it, and how it stands against the framework's current version
- what settings file for the host it generated, and what in the project is now particular to this host
- whether a local preview runs in workerd, the real runtime, or in Node standing in for it
- whether the early warning system's worker check can load this site's bundle, which until now has had only icarus to load
- how quickly the deployed page answers, the first time and after

### Components

Before any data, we build a small site of a few routes, to learn what it is like to write components in the candidate's language and compose them: a layout the routes share, a component that appears on more than one route, a list, and a list that holds two kinds of thing. This is the fuzziest of the challenges. The others end in something that works or doesn't, and this one ends in a judgment about how the code reads.

**Where a component gets its data.** In our sites a component that needs a shared value reads it from the store, directly, wherever the component sits in the tree. Tutorials mostly teach another way, passing data down from parent to child and sending changes back up. React's official tutorial is built on it. Its lesson on lifting state up says to "declare the shared state in their parent component instead", and React's own documentation names what that turns into in a deep tree, *prop drilling*. Its guide to managing state offers only what is built in, and names no store, though teams building real sites nearly always bring one. So for some candidates the taught road and the practiced road differ, and we note which one the framework's scaffold and documentation assume, and how natural the direct way is.

**The templating language.** Here the candidates divide by family. Vue and Svelte use templates, HTML with a few added directives, in which a component declares ahead of time the shape its output can take: a list here, of this kind of thing, zero or more of them. JSX, which React uses, is JavaScript, so any expression can build any part of the tree while the code runs. Each side gives something up. Vue's documentation says templates are "easier to statically analyze", which lets its compiler skip the parts of a page that can't change, and concedes that render functions, its equivalent of JSX, "are more flexible than templates when dealing with highly dynamic logic". The list of two kinds shows the difference. In JSX it is a loop with a condition inside. In a Vue template a list holds one kind of thing, so the list holds a small component that turns into one kind or the other, which Vue provides for.

**Whether a limit helps.** A freer language can express more, and people who prefer React count that as proof. A more limited one can keep a design plain: there are only so many ways to write a thing, and a reader learns a component's shape from its template without running it in their head. The same limit can also force a workaround that a freer language wouldn't need. In cold3 the places where a Vue template couldn't say something directly have been few, and working around them hasn't been hard. So in each candidate we note every place where we wanted to write something the language wouldn't take directly, what we did, and whether the result was plainer or more tangled than the direct version would have been. The survey shows trouble on both sides of this trade: among front-end frameworks in State of JS 2025, state management drew 215 mentions, excessive re-rendering 67, and framework-specific syntax 57.

We also record the ordinary facts: how many files and lines the small site took, how a route's parameters reach a component, how styles are shared across the site and scoped to a component, and what the framework imports for us.

### Counter

A page shows a number and a button, and pressing the button adds one. It is simpler than a list of things to do, and it can't work unless the whole stack is connected: a component draws the number and the button, a store holds the number for the tab, an endpoint takes a POST to read the number or raise it, and trusted code on the server reads and writes the database. It was among the first things built in cold3, and it is still there.

The counter tells us how a candidate renders, and we try it each of these ways.

- **Fetched with curl,** so that no script ever runs. The number has to be in the HTML, which means the server rendered the component with its data.
- **Loaded in a browser.** The number is there at first paint, and the browser takes over without asking the server for it a second time.
- **Reached by a click** from a home page that doesn't show the counter. Now the same component code runs in the browser, and it makes a real POST for the number. The page should appear at once and fill in.
- **Left and returned to.** No request goes out, because the store still has the number.
- **Shown twice on one page.** One request serves both, and pressing the button in one changes the number in the other, because both read the store.
- **Pressed.** The POST reaches the server, the write is awaited, and the new number comes back.
- **Fetched cold on a slowed connection,** as a stranger arriving from a shared link would. We record the bytes sent, the script the browser runs, and how soon the page answers a tap, which is the measurement the section on where rendering happens asks for.

For each candidate we record how much of the counter is plain JavaScript and how much is the framework's, and whether the pattern for data that the server render may or may not need came from the documentation. In cold3 it didn't. The store that feeds the counter carries an essay on what was tried and what finally worked, and it calls the result hand-rolled and suspects a better idiom exists. A candidate where this is an ordinary, documented thing has an advantage that matters every day.

**The store.** The counter shows which store for shared state the candidate brings or recommends, how state travels from the server's render to the browser, and how that store stands as a principal module: its version, its age, who maintains it, and how many people use it.

**Universal rendering.** This is the rendering we want, and the counter's cases above are its definition. The server renders the first page a person requests, with its data, so that a crawler, or the preview of a link pasted into a chat, gets real content, and the person sees a finished page at once. After that the application is loaded in the browser, and the browser does the rendering: a click runs our page code on the person's own processor, which is fast and mostly idle, and the only thing that crosses the wire is the data. That is the least traffic and the least work for our servers, so it is quicker for the person and cheaper for us.

Frameworks offer several ways to render, and we record which ones each candidate has, which is its default, and which most of its users choose, since the section on popularity says what it costs to configure a framework off its main road. The React world has moved its main road. With server components, a component can be marked to render only on the server, and after the first load a click still asks the server to render those parts of the next page and send the result, which React merges into what the browser already has. The case made for it is that such a component's code and libraries never ship to the browser, that it can read the database directly without an endpoint between, and that one trip fetches what several requests from the browser would have. The costs are the ones the surveys and the published accounts name: a boundary between server and client that developers find hard to hold in mind, and a larger surface on the server, where the severe vulnerability of late 2025 was found. For any candidate built on React, we find out whether universal rendering as we mean it is still a supported, common way to use it.

### Sharing cards

A link to a post, pasted into a chat or a feed, shows a small picture with the post's text. The site has to render that picture itself, on a worker, and cache it. cold3 does this, with difficulty, and our briefing on portability tells the story: a renderer made by one host's company that compiled WebAssembly as it ran, which a worker forbids, a fix that existed only in a beta, and a cache that has a worker call itself.

For each candidate we render one card with a post's text, on a deployed worker.

- which modules exist for it, who makes them, and how many people use each
- whether the module is a wrapper particular to the framework, or a general renderer we could call ourselves
- whether it runs in workerd as a deployed worker gets it, which the early warning system can check before a deploy
- what caching it needs, and how much of that is particular to the host

This challenge passes or fails: a card renders on a deployed worker or it doesn't. Among the candidates that pass, we compare what it took. A solution built from released modules with many users scores well, and one that leans on a little-used module and holds another at an old version, as cold3's does, passes with points off.

We expect this to be easiest of all in the most popular framework on its maker's own host. That says little about our host, and it is a fair picture of what the easy road elsewhere looks like.

### OAuth proof flow

A person proves, once, that they control an account at another site, like Google or Discord. They press a button, go to the other site, approve, and come back, and our server records the proof. This is the one piece of identity that needs an outside library, because each provider works differently and keeps changing. It is not our sign-in system, which the section on user identity describes.

For each candidate we get the flow working against one real provider.

- which library does it, who maintains that library now, and whether it is being built forward
- whether we can use only the exchange with the provider, without the library's own sessions and users
- how many lines of ours it took, and whether they came from documentation
- which cookies the flow sets, and how long each lasts
- how the outcome gets back to the page, since the flow is a navigation through another site and not a call our page makes

This one also passes or fails first: a person completes the flow or they don't. Between two candidates that both pass, we compare how simple and how mainstream the solution is. cold3's would pass with points off, since it uses a library that isn't the most used for the job, in a way its makers didn't intend.

## Candidates

Before the search, the developer had a list of their own in mind and kept it back so that it wouldn't steer the research: Nuxt, Next.js scaffolded in its modern, minimal form, TanStack Start, SvelteKit, and one or two of the newer frameworks, Astro for one. The search found every one of them on its own, and added React Router and Solid 2. Hono, the other newer name on that list, is among those identified and not included, for the reason given there.

This is the wider list, from which a short list comes next. Everything here was read on December 15, 2026: versions, dates and weekly downloads from the npm registry, stars from GitHub, and the rest from each project's own pages and each host's documentation. Downloads are npm's raw weekly count, which includes automated installs, so they show scale and not exact use.

### How we searched

We wanted a list no single source decided, so we drew names from several and noted which sources named each.

- **Hosts' own lists.** Which frameworks each serverless host documents as supported: Cloudflare, Netlify, Vercel, AWS Amplify, Deno Deploy and Firebase App Hosting. Cloudflare's has two parts, the framework guides, whose order reflects in part what Cloudflare promotes, and the plainer list of frameworks its tool detects and configures unaided.
- **Surveys.** State of JS for 2024, 2025 and 2026, the last released on December 10, 2026, with State of React 2025 and the Stack Overflow surveys of 2025 and 2026. The percentages below are computed from State of JS's public data: usage is the share of respondents who have used a framework, and satisfaction is the share of those users who would use it again. The 2026 edition had 2,627 respondents against 13,002 the year before, so its figures for small frameworks are rough.
- **npm.** Weekly downloads, current version, first release and the date of 1.0 for about fifty packages.
- **Each project's own pages,** for what it says it is for, how it renders, what it is built on, who maintains it and how it reaches Workers.
- **The edges of the field.** Server frameworks, the batteries-included frameworks in the manner of Rails, HTML over the wire, and what launched in 2025 and 2026, so that nothing was left out unseen.
- **Coverage by family.** For each interface library we named its full stack frameworks: React, Vue, Svelte, Solid, Angular, Qwik and Preact.

A framework is a candidate when it is open source, alive and released, takes a site from the page to the server, can render universally as the counter challenge defines it, and reaches Cloudflare Workers and other serverless hosts by a supported path. Astro was on the list as an exception to the rendering test, and has since been set aside for it.

| Candidate | Interface | Weekly downloads | Used, 2026 | Satisfied, 2026 | 1.0 | Current major since | Other hosts listing it, of five | Maintainers employed by |
|---|---|---|---|---|---|---|---|---|
| Next.js | React | 95.3M | 60.4% | 49.9% | Oct 2016 | Oct 2025 | 5 | Vercel |
| Astro | any, as islands | 13.9M | 34.6% | 95.6% | Aug 2022 | Jun 2026 | 4 | Cloudflare |
| Nuxt | Vue | 3.8M | 24.0% | 76.6% | Jan 2018 | Jul 2025 | 5 | Vercel |
| SvelteKit | Svelte | 5.4M | 20.9% | 89.1% | Dec 2022 | Oct 2026 | 4 | the Svelte team, in part at Vercel |
| TanStack Start | React, Solid | 18.2M | 14.8% | 90.4% | Oct 2026, declared stable | Oct 2026 | 3 | independent, sponsored |
| React Router | React | 4.7M for its framework package | not tracked | not tracked | Nov 2024 as a framework | Jun 2026 | 2 | Shopify |
| Solid 2 | Solid | 285K for SolidStart | 4.4% for SolidStart | 78.1% | May 2024 for SolidStart | Nov 2026 | 3 | volunteers, sponsored |

The survey's direction over three years is as telling as its level. Next.js's use rose from 54.5% to 60.4% while its satisfaction fell from 68.7% to 49.9%, so that half of the people who have used it now would not choose it again. Astro's use rose from 23.0% to 34.6% with satisfaction steady near 95%. SvelteKit rose from 16.6% to 20.9% and Nuxt from 22.7% to 24.0%, with Nuxt's satisfaction slipping from 81.6% to 76.6%. TanStack Start entered the survey in 2026 already at 14.8%, after leading the write-in answers the year before. State of JS has never listed React Router as a framework; under its old name, Remix, satisfaction fell from 80.2% to 56.8%, and in State of React 2025 React Router itself had 82.7%.

### The two that go forward

#### Nuxt

[nuxt.com](https://nuxt.com) · [GitHub](https://github.com/nuxt/nuxt) · [npm](https://www.npmjs.com/package/nuxt)

"The Full-Stack Vue Framework", and the one cold3 runs on. Version 4.7.1, with 4.0 released in July 2025 and Nuxt 3 at the end of its support since July 2026. Universal rendering is its default and its mainstream use. It is built on Vite, Nitro and h3, with Vue Router, and Pinia is the store Vue recommends. Its host adapter is a preset inside Nitro, kept by the same team, and Nitro has presets for some two dozen hosts. Every host we checked lists Nuxt, though Firebase lists it as community supported. Its team joined Vercel in July 2025, with a written promise of the MIT license, open governance and a vendor-neutral Nitro.

To watch: Nuxt 5 is scheduled, estimated for the end of 2026 and not yet released, and it is built on Nitro 3, still a release candidate, and h3 2. That move changes server APIs and the syntax of route rules, and it lands inside our two years. Its documentation is in TypeScript. Cloudflare lists it below the fold in its guides and fourth among the frameworks its tool configures unaided. Nuxt reaches Workers through Nitro's own preset, where the other candidates use Cloudflare's plugin for Vite, which also runs a site's server code in workerd during development. Whether Nitro 3 will build on that plugin for Workers is something we'd want answered by Nitro and Cloudflare themselves, as a stated and supported path, before leaning on it.

What the evaluation showed: Nuxt took our way of holding data with the least code of any candidate and nothing switched off. Its store is a Pinia store of about twenty lines, Pinia carried the store's state from the server's render to the browser without a line of ours, and we declined Nuxt's own composables for fetching and sharing data with no setting and no warning. A page says what the server should wait for in one line. Two things to carry with it: Vue's server renders sibling components at the same moment, so the wait belongs in the page and not in a component, as the scaffolding notes tell; and a component uses the store, the helpers and other components with no import, so a reader has to know where Nuxt finds each name.

#### TanStack Start

[tanstack.com/start](https://tanstack.com/start) · [GitHub](https://github.com/TanStack/router) · [npm](https://www.npmjs.com/package/@tanstack/react-start)

"A full-stack framework for React and Solid", grown from TanStack Router. Full server render with client navigation is its main model, with server components optional and experimental; its documentation says "You do not need React Server Components to use Start's server functions or SSR." It is built on Vite and its own router, with server functions, and recommends TanStack Query for data. Cloudflare is an official hosting partner and both sides document the Workers path. Its makers are independent and funded by sponsors, Cloudflare, Vercel and Netlify among them. It is where several of the teams in the published accounts went.

To watch: it was declared stable on October 13, 2026, two months ago, which makes it the bet the section on maturity describes. Its 18 million weekly downloads look high beside its age. The likely reason, from one source, is that Lovable, which builds applications with an agent, switched its new projects to TanStack Start in May 2026, so many of those installs are generated applications and not teams that chose it. That is real use, and a different kind of crowd from the one the section on popularity has in mind. Its typed routing is the feature it is proudest of, so it is likely at the intended level for TypeScript. It had a cross-site scripting vulnerability in September 2026.

What the evaluation showed: TanStack Start held our way of holding data in React with nothing written to restrain it. A route's loader runs on the server and in the browser, so a page says what it needs once, in one line, and a helper of ours returns the wait only on the server. The router is made once for each request and once for a tab, and has documented options for carrying state of ours from one to the other, so a store is made with the router and crosses in two lines. The store is ours: a general part of about twenty-five lines that holds values, tells components when one changes and fetches only what is missing, and a part for each kind of data on top. It ships guidance for agents inside its packages at the installed version, which our agents read and followed. We go forward without TanStack Query, which three quarters of its projects have and which worked for us with its defaults switched off, and without Zustand. Either can be added later, a file at a time.

To watch, beyond the paragraph above: its core is two people by a quarter's commits, with a large backlog of issues. Part of its crowd is one company's default. We own a small store, with failed reads and answers that arrive out of order still to decide. And the React stack we chose is a small share of React's projects, as the section on the whole field says.

### Size and momentum in React stacks

Popularity weighs more in choosing a React stack than in choosing among the others, because the crowd is the reason to choose React at all. A stack built on React that few people use has React's costs without the thing they buy. Only one React stack needs to go forward, so this section sizes up the ones we scaffolded: `reactrouter`, `zustand`, `tanstackquery` and `tanstack`. They are two frameworks, React Router and TanStack Start, each with and without a store library, and two such libraries, Zustand and TanStack Query. Everything here was read on December 20, 2026: downloads from npm, repository figures from GitHub, and each quotation from the page linked beside it.

#### What happened, in order

- **May 2014.** React Router's repository is created. It becomes the router most React applications use.
- **October 2016.** Next.js 1.0.
- **2019.** The repositories for TanStack's router, TanStack Query and Zustand are all created within the year.
- **May 15, 2024.** The Remix team, at Shopify, [folds its framework into React Router](https://remix.run/blog/merging-remix-and-react-router):

> What we planned to release as Remix v3 is now going to be released as React Router v7.

> The Remix packages are going to take a little nap.

- **November 2024.** React Router 7 is released with its framework mode. By December the same page carries a note: "We now recommend starting all new projects with React Router v7 and upgrading existing Remix apps."
- **January 1, 2025.** Meta archives Recoil, its state library for React. The [repository's banner](https://github.com/facebookexperimental/Recoil) reads: "This repository was archived by the owner on Jan 1, 2025. It is now read-only."
- **February 14, 2025.** React's own team [retires Create React App](https://react.dev/blog/2025/02/14/sunsetting-create-react-app), for years the standard way to start a React project:

> Today, we're deprecating Create React App for new apps, and encouraging existing apps to migrate to a framework, or to migrate to a build tool like Vite, Parcel, or RSBuild.

- **May 28, 2025.** Remix's founders [announce Remix 3](https://remix.run/blog/wake-up-remix), a new framework that is not React: "That means no critical dependencies, not even React." Of React Router the same post says:

> It has a dedicated team, long-term backing, and an open governance model to keep it growing for years to come.

- **October 23, 2025.** React Router's maintainers [propose version 8](https://github.com/remix-run/react-router/discussions/14468) under the heading "Less is More", with a major version about once a year "so application developers can prepare in advance".
- **Winter 2025 to 2026.** [State of React 2025](https://2025.stateofreact.com/en-US/libraries/) lists Next.js at 80% by use and React Router at 72.2%, and says "TanStack Start made big waves despite being a relatively new project, going from 55% to 81% awareness in just one year!"
- **May 13, 2026.** Lovable, which builds applications with an agent, [changes what it generates](https://lovable.dev/blog/building-apps-using-tanstack-start). Its table of the change shows the framework going from "Vite + React Router" to "TanStack Start (TanStack Router)":

> Starting May 13, new projects are Server-Side Rendered (SSR) and powered by TanStack Start.

- **June 2026.** React Router 8.0.
- **July 6, 2026.** A user asks Shopify's own package for building Shopify apps on React Router [to support version 8](https://github.com/Shopify/shopify-app-js/issues/3319). In December the issue is open with no reply from a maintainer, and a commenter notes the package "still declares react-router ^7.6.2".
- **October 2026.** Remix 3.0 is released. The [Remix newsletter](https://remix.run/newsletter/47) reports a talk on Shopify's Editions site, which is rebuilding on Remix 3 "without React". The same newsletter covers React Router 8.5 and says of APIs it deprecates: "The existing APIs will continue working in v8 and will be removed in v9 (estimated release mid-2027)."
- **October 13, 2026.** TanStack [declares Start stable](https://tanstack.com/blog/tanstack-start-1-0), naming Netlify and Lovable among the partners that fund it:

> TanStack Start 1.0 is finally stable. And we're really excited to officially call it ready for production.

- **December 2026.** [React's documentation](https://react.dev/learn/creating-a-react-app) recommends, in this order, Next.js, React Router and Expo as full stack frameworks, and lists "TanStack Start (Beta)" under other frameworks, two months after it left beta.

No maintainer of React Router, TanStack Start, Zustand or TanStack Query has told people to stop using it. The projects that were told to stop are the ones above: Create React App, Recoil and the old Remix packages.

#### Installs, as a share of React's

Raw download counts mislead this year. Every package below grew five to seven times in eighteen months, React itself from 42 million a week to 297 million, as agents began installing packages at scale. So the first table gives each package's weekly installs as a percentage of React's in the same month, which says how much of the React world carries it.

| | Jul 2025 | Jan 2026 | May 2026 | Jul 2026 | Sep 2026 | Nov 2026 | Dec 2026 |
|---|---|---|---|---|---|---|---|
| Next.js | 29% | 35% | 28% | 31% | 33% | 35% | 32% |
| `react-router`, the library | 46% | 34% | 38% | 32% | 31% | 30% | 29% |
| `@tanstack/react-router`, the library | 1.7% | 2.4% | 12% | 14% | 12% | 10% | 12% |
| `@react-router/dev`, React Router as a framework | 0.8% | 1.1% | 1.1% | 1.1% | 1.3% | 1.6% | 1.6% |
| `@tanstack/react-start`, TanStack Start | 0.1% | 0.4% | 9.5% | 11% | 8.8% | 5.2% | 6.1% |
| `@remix-run/react`, the old Remix | 1.0% | 0.6% | 0.7% | 0.6% | 0.3% | 0.3% | 0.4% |
| Zustand | 21% | 26% | 28% | 29% | 32% | 36% | 35% |
| TanStack Query | 27% | 23% | 41% | 39% | 37% | 33% | 34% |
| Redux Toolkit | 13% | 14% | 15% | 16% | 17% | 19% | 19% |
| Jotai | 4.3% | 3.7% | 3.3% | 3.4% | 3.5% | 3.9% | 4.0% |
| Recoil | 1.3% | 0.7% | 0.4% | 0.3% | 0.3% | 0.2% | 0.2% |

The same packages in millions of installs a week:

| | Jul 2025 | Jan 2026 | Jul 2026 | Dec 2026 |
|---|---|---|---|---|
| React | 42.4 | 62.2 | 159.3 | 297.5 |
| Next.js | 12.4 | 21.5 | 48.9 | 95.9 |
| `react-router` | 19.4 | 21.4 | 51.3 | 87.1 |
| `@tanstack/react-router` | 0.7 | 1.5 | 22.2 | 34.8 |
| `@react-router/dev` | 0.3 | 0.7 | 1.8 | 4.9 |
| `@tanstack/react-start` | 0.1 | 0.3 | 17.7 | 18.2 |
| Zustand | 9.0 | 16.4 | 46.7 | 103.9 |
| TanStack Query | 11.6 | 14.2 | 61.7 | 100.0 |

#### The projects

| | Stars | Contributors, all time | Commits, last 13 weeks | Commits, last 52 weeks | Open issues and pull requests |
|---|---|---|---|---|---|
| Next.js | 144,083 | | 1,795 | 5,428 | 4,293 |
| React Router | 56,671 | 1,380 | 260 | 907 | 186 |
| Remix, now Remix 3 | 33,500 | | 457 | 1,633 | 115 |
| TanStack Router and Start | 15,476 | 763 | 248 | 1,347 | 964 |
| Zustand | 59,135 | | 15 | 112 | 3 |
| TanStack Query | 50,768 | | 995 | 1,951 | 191 |

TanStack's router and Start share one repository, which also holds the Solid versions of both.

#### Which combinations people run

GitHub's search counts the public projects whose `package.json` names a package. Of 64,736 that name one of the two frameworks, this is how they divide by which of the two store libraries they name with it.

| Combination | Projects | Share | Our scaffold |
|---|---|---|---|
| TanStack Start with Query | 29,192 | 45% | `tanstackquery` |
| React Router alone | 16,050 | 25% | `reactrouter` |
| TanStack Start alone | 10,504 | 16% | `tanstack` |
| TanStack Start with Query and Zustand | 4,152 | 6% | |
| React Router with Query | 1,794 | 3% | |
| React Router with Query and Zustand | 1,290 | 2% | |
| React Router with Zustand | 1,250 | 2% | `zustand` |
| TanStack Start with Zustand | 504 | 1% | |

- **Each framework has one mainstream arrangement:** TanStack Start with Query, three quarters of its projects, and React Router with neither library, about the same share of its own.
- **TanStack Start alone is a real third,** one in four of that framework's projects.
- **Zustand as the only store is rare under either framework.** Three quarters of the projects that have Zustand have Query too, the pairing in which Query holds what came from the server and Zustand holds what the browser owns.
- **Most projects with Query don't join it to the server render.** Only 18% of TanStack Start's projects name the package that does that.

These counts are public repositories only, GitHub gives them approximately, and they include generated applications in numbers we can't see.

#### What this shows

- **Next.js is the crowd, and we set it aside.** It holds about a third of React's installs and that share is steady. Whichever of the other two we take, we are a step off React's main road, in a community somewhere between one and six percent of React's installs.
- **React Router the library is growing in installs and shrinking in share.** It went from nearly half of React's installs to under a third in eighteen months. It is still installed two and a half times as often as TanStack's router.
- **React Router as a framework is small and growing slowly.** Its framework package is in under 2% of React's installs, about a quarter of TanStack Start's.
- **TanStack Start's rise is one event.** Its share went from under 1% to nearly 10% in the month Lovable switched, and has moved between 5% and 11% since. Lovable was generating React Router applications before, which fits the dip in React Router's share that same summer. TanStack names Lovable among the partners that fund it. A base that arrived by one company's default can leave the same way.
- **React Router's steward is building something else.** Shopify's Remix team maintains React Router, and its newer work, Remix 3, has left React. In the last quarter the Remix repository had nearly twice the commits of React Router's. Shopify's own package for React Router has sat a major version behind for five months without a maintainer's answer. Against that, React Router has a stated governance model, a yearly release plan and a version 9 on the calendar.
- **TanStack is moving fast and is stretched.** Its repository has more commits over the year than React Router's and five times the open issues. It is independent, funded by partners that include hosts and Lovable.
- **React's own documentation still ranks React Router first of the two,** and hasn't caught up with TanStack Start leaving beta.
- **The stores are in the crowd either way.** Zustand and TanStack Query are each in about a third of React's installs, more than either framework by an order of magnitude, and Zustand's share has risen every quarter. Zustand's repository is nearly finished software: three open issues and about two commits a week.

#### How far to trust this

- **npm counts installs, not teams.** Automated builds and generated applications count the same as a person choosing a tool, and this year they are much of the total.
- **A share of React's installs is our own measure.** It removes the general rise and can't tell a package installed alongside React from one installed in place of another.
- **Stars measure attention over a project's whole life,** so they favor the older project.
- **The survey figures are from a year ago,** before TanStack Start was stable and before Lovable's switch.

### The whole field, by size

This puts every stack we scaffolded on one board. It counts the public projects on GitHub whose `package.json` declares each framework, read on December 20, 2026: about 2.8 million projects in all. The two React frameworks are divided by which store library a project names with them, as the section above counts them. Bold marks the two that go forward.

| Rank | Stack | Public projects | Share | Our scaffold |
|---|---|---|---|---|
| 1 | Next.js | 2,338,816 | 83.5% | `nextjs`, set aside |
| 2 | Astro | 188,416 | 6.7% | `astro`, set aside |
| 3 | SvelteKit | 111,488 | 4.0% | `sveltekit`, set aside |
| 4 | Nuxt | 70,272 | 2.5% | **`nuxt`** |
| 5 | TanStack Start with Query | 33,344 | 1.2% | `tanstackquery`, not taken |
| 6 | Remix 1 and 2, the old packages | 20,480 | 0.7% | |
| 7 | React Router alone | 16,050 | 0.6% | `reactrouter`, set aside |
| 8 | TanStack Start alone | 10,504 | 0.4% | **`tanstack`** |
| 9 | SolidStart, the older Solid framework | 3,920 | 0.14% | |
| 10 | React Router with Query | 3,084 | 0.11% | |
| 11 | Solid 2 | 2,240 | 0.08% | `solid`, set aside |
| 12 | React Router with Zustand | 1,250 | 0.04% | `zustand`, set aside |
| 13 | TanStack Start with Solid | 727 | 0.03% | `tanstacksolid`, set aside |
| 14 | TanStack Start with Zustand | 504 | 0.02% | |

- **This counts what exists, and not what is being started.** A framework from 2016 has had ten years to gather projects, and TanStack Start has been stable for two months. By this week's installs on npm the order below the top differs: TanStack Start with Query is about three times Nuxt, and TanStack Start alone is level with it.
- **The counts are approximate.** They are public repositories only, GitHub rounds them, and Next.js, Nuxt and Astro are counted by the dev command in a project's scripts, since a search for a word as plain as "next" matches too much.

#### Why what remains is far down the board

A reader who has followed this document to here has a fair objection. We say there is safety in numbers. Then we set aside the top three stacks on this board, which hold 94% of it, and the larger of the two we carry forward has 2.5%. And we kept React for the sake of its crowd, while the React stack we chose has a seventh of Nuxt's projects. Both are true, and here is why we think they are consistent.

- **A crowd protects the people on the same road.** The section on popular frameworks says a framework's numbers thin out by host and by configuration, and that a very popular framework used in a way few of its users pick can leave a site in a smaller crowd than a less popular one used the way nearly everyone uses it. That is what we found at the top of this board. Next.js as its tool delivers it didn't run on our host, reaches that host only through an adapter its makers don't write, and renders our way only in the router it has stopped leading with. Astro doesn't render our way at all. SvelteKit's data moves the opposite way from ours. Being inside a figure of 83.5% would not have put us among people doing what we do.
- **A site stands in more than one crowd.** One is the framework's: the people who meet its bugs, write about its routing and its build, and keep its path to a host working. Another is the interface library's: the people who make and use the components, the wallet and sign-in modules, and every other package a real site brings in. These are different sizes for different stacks, and this board measures only the first.
- **React's crowd is the second kind, and every React stack has all of it.** A React component or hook doesn't know which framework is around it. So a React stack at 0.4% of this board still draws on the largest module ecosystem there is, the one where a need is met by the package most people use. That is the crowd we kept React for. cold3's hardest stretches, its sharing cards and its sign-in through another site, were troubles of that kind and not of the framework's.
- **Nuxt and a small React stack trade opposite ways.** Nuxt has the larger and steadier framework crowd of what remains, 2.5% of what exists and the same share of what is being installed, and a module ecosystem that is a few percent of React's, made of ports. A React stack on TanStack Start has the reverse: a framework crowd that is small and new, and the whole of React's modules. Neither has both, and none of the three stacks that do have both fit us.
- **A small framework crowd is a cost, and we plan around it.** We keep the framework a thin layer over plain JavaScript, so that less of what we write depends on it. We weigh who else runs it where we do: Lovable, the largest user of TanStack Start, deploys every application it generates to our host. And we weigh what a framework ships to help an agent work in it at the version installed.

So the numbers we look for are the ones on our own road: our host, our way of rendering, our way of holding data. On that road the choices are all small, and we would rather know that and say it than count ourselves part of a crowd that is going somewhere else.

### The stores, side by side

The last example we built in the scaffolds is counters with names, which the scaffolding notes describe: the server holds a count for each name, every answer is a snapshot that carries the total across all of them, a list fills the store, and the tab keeps a tally the server never hears. Five scaffolds have it. Each was first written by an agent alone, and then we cleaned up all five with each in view of the others and gave them the same names for the same things, so they can be read line against line. The code below is each scaffold's own as it stood on December 21, 2026, with its comments trimmed.

Every store has the same parts: `take` applies an answer, `load` reads a name the tab lacks, `list` reads the list, and `add` is a press.

#### `nuxt`: Pinia

```js
export const useCounterStore = defineStore('counter', () => {
  const counts = ref({})
  const names = ref(null)
  const total = ref(null)
  const tally = ref(0)
  const reads = {}

  function take(answer) {
    if (answer.counts) { Object.assign(counts.value, answer.counts); names.value = Object.keys(answer.counts) }
    else counts.value[answer.name] = answer.count
    total.value = answer.total
  }
  function read(address) { return reads[address] ??= $fetch(address).then(take) }

  function load(name) { if (!(name in counts.value)) return read(`/api/count/${name}`) }
  function list() { if (!names.value) return read('/api/count') }
  async function add(name) {
    take(await $fetch(`/api/count/${name}`, { method: 'POST' }))
    tally.value++
  }

  return { counts, names, total, tally, load, list, add }
})
```

A page says what the server waits for in one line, and the same line starts the read in the browser:

```js
serverWaits(store.load('apples'), store.load('pears'))
```

#### `tanstack`: TanStack Start, with a store of our own

The general part, `store.js`, which knows nothing about counters:

```js
export function createStore(values) {
	let listeners = new Set()
	let asking = {}

	return {
		values,
		get: (key) => values[key],
		set(changes) {
			Object.assign(values, changes)
			for (let listener of listeners) listener()
		},
		subscribe(listener) {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		need(key, ask) {
			if (values[key] === undefined) asking[key] ??= ask()
			return asking[key]
		},
	}
}

export function useValue(store, key) {
	let get = () => store.get(key)
	return useSyncExternalStore(store.subscribe, get, get)
}
```

The counters' part, `counts.js`:

```js
function take({ name, count, counts, total }) {
	let changes = { total }
	if (counts) changes.names = Object.keys(counts)
	else counts = { [name]: count }
	for (let n in counts) changes['count/' + n] = counts[n]
	return changes
}

export function createCounts() {
	let store = createStore({ tally: 0 })
	return {
		...store,
		load: (name) => store.need('count/' + name, () => getCount({ data: name }).then((answer) => store.set(take(answer)))),
		list: () => store.need('names', () => getList().then((answer) => store.set(take(answer)))),
		add: (name) => addCount({ data: name }).then((answer) => store.set({ ...take(answer), tally: store.get('tally') + 1 })),
	}
}
```

The router is made with one of these, and carries what it holds to the browser:

```js
const counts = createCounts()
return createTanStackRouter({
  routeTree,
  context: { counts },
  dehydrate: () => counts.values,
  hydrate: (sent) => counts.set(sent),
})
```

A route says what the server waits for in its loader, which runs on both sides:

```js
loader: ({ context }) => serverWaits(context.counts.load('apples'), context.counts.load('pears')),
```

#### `tanstackquery`: TanStack Start with TanStack Query

```js
function take(client, { name, count, counts = { [name]: count }, total }) {
	for (let n in counts) client.setQueryData(['count', n], counts[n])
	client.setQueryData(totalKey, total)
	return counts
}

export const countQuery = (name) => ({ queryKey: ['count', name], queryFn: async ({ client }) => take(client, await getCount({ data: name }))[name] })
export const listQuery = { queryKey: ['list'], queryFn: async ({ client }) => Object.keys(take(client, await getList())) }
export const totalKey = ['total']
export const tallyKey = ['tally']

export async function add(client, name) {
	take(client, await addCount({ data: name }))
	client.setQueryData(tallyKey, (tally = 0) => tally + 1)
}
```

Its loader names the queries a page shows:

```js
loader: ({ context }) => serverWaits(context, countQuery('apples'), countQuery('pears')),
```

#### `zustand`: React Router with Zustand

```js
function take(state, { name, count, counts, total }) {
  return {
    ...state,
    counts: { ...state.counts, ...(counts ?? { [name]: count }) },
    names: counts ? Object.keys(counts) : state.names,
    total,
  };
}

export function createCounts(answers) {
  const reads = {};
  return createStore((set, get) => {
    const read = (address) => (reads[address] ??= ask(address).then((answer) => set((state) => take(state, answer))));
    return {
      ...answers.reduce(take, blank),
      load: (name) => name in get().counts || read("/api/count/" + name),
      list: () => get().names || read("/api/count"),
      add: (name) => ask("/api/count/" + name, { method: "POST" }).then((answer) => set((state) => ({ ...take(state, answer), tally: state.tally + 1 }))),
    };
  });
}
```

#### `reactrouter`: React Router, with the same store of our own

Its `store.js` is the same file as in `tanstack`, byte for byte, and its `counts.js` differs only in calling an endpoint with `fetch` where `tanstack` calls a server function, and in starting from the answers the server's loaders waited for.

Under React Router, in both scaffolds, a page says what it needs in three places. A loader for the server:

```js
export async function loader() {
  return Promise.all([countRead("apples"), countRead("pears")]);
}
```

A loader for the browser, whose only job is to stop the router calling the first one on navigation:

```js
export const clientLoader = () => null;
```

And an effect in each component, which asks again in the browser for what the tab lacks:

```js
useEffect(() => void counts.load(name), [counts, name]);
```

#### Across the five

Lines are lines of code, without comments and blanks.

| | `nuxt` | `tanstack` | `tanstackquery` | `zustand` | `reactrouter` |
|---|---|---|---|---|---|
| Store, the part about counters | 20 | 25 | 21 | 28 | 18 |
| General store of ours, written once | none | 25 | none | none | 25 |
| Components | 23 | 31 | 29 | 36 | 34 |
| Pages or routes | 54 | 66 | 66 | 71 | 72 |
| A page's needs are stated | once | once | once | twice | twice |
| Written only to hold the framework back | nothing | nothing | two settings | a loader that returns nothing, on each page | the same |
| The store reaches the browser by | Pinia, unasked | two lines, once | Query's integration, once | loader answers, folded in at the root | the same |
| One counter changing renders the others again | no | no | no | no | no |

- **In their best form the stores are nearly the same code.** Our way of holding data carries to every stack, so the store is not what separates them, and neither is the count of lines.
- **What separates them is how many things a person must hold in mind to add a page that shows data from the server.** Under React Router it is a loader for the server, a loader for the browser that cancels it, an effect in the component that asks for the same data again, the root component folding every route's answers into the store, and the fact that nothing ties the first to the third. Under TanStack Start and under Nuxt it is one line, which serves the server and the browser both.
- **A principal module buys about twenty-five lines, once.** Pinia and Zustand each stand where the general store stands. TanStack Query stands there too and also does the bookkeeping by name. None of them changed the shape of the part about counters.
- **TanStack Query fits better cleaned up than in its first draft.** With one `take` its store is as short as any. What stays particular to it is keys written as arrays in several places, a special token for reading an entry nothing fetches, and two defaults switched off for the whole application.
- **TanStack Start is plain about what Nuxt does unseen.** Its store crosses to the browser in two lines a reader can point to, every name in a file is imported, and the wait happens in the route before anything renders. Nuxt needs less written and shows less.

### What scaffolding found

We scaffolded all seven of the original candidates in a throwaway folder, each with its own tool and its mainstream answers, built each once, and audited what each installed. TanStack Start was scaffolded twice, with React and with Solid. The scaffolding notes hold how each scaffold was made, where we left a scaffolder's defaults, and the full comparison. The short of it:

| | Packages installed | Size installed | JavaScript sent, gzipped | Build warnings | Unreleased principal modules | Trouble |
|---|---|---|---|---|---|---|
| SvelteKit | 47 | 43 MB | about 35 kB | 0 | none | none |
| Next.js | 23, with most of its dependencies compiled inside | 329 MB | about 183 kB | 0 | none | none |
| React Router | 176 | 107 MB | about 116 kB | 0 | none | none |
| TanStack Start, React | 158 | 147 MB | 112 kB | 21 | Nitro 3 beta, h3 2 release candidate | a failed setup step |
| TanStack Start, Solid | 163 | 136 MB | 52 kB | 1 | the same | a failed setup step |
| Astro | 189 | 141 MB | none | 0 | none | none |
| Solid 2 | 159 | 150 MB | about 69 kB, for a small application | 0 | two small ones before 1.0 | none |
| Nuxt | 460 | 167 MB | 68 kB | 2 | none | none |

- **Every candidate but Next.js builds on Vite 8.** The pipeline is close to the same whichever of the others we choose.
- **SvelteKit's scaffold is the smallest, the quietest, and the one that took plain JavaScript most readily.**
- **Nuxt's is the largest tree,** and its versions are current.
- **TanStack Start's default server engine is a beta of Nitro 3,** the same unreleased major that Nuxt 5 waits for, and its scaffold was the only one with trouble. With Solid it installs Solid 1, the previous generation.
- **The React scaffolds send two to five times the script of the others** for one starter page.
- **Next.js no longer offers its older router at the door,** so universal rendering as we mean it is off its delivered path, and it turns on by default a caching feature its Workers path doesn't yet support.
- **Astro builds a file and sends no script,** which is what it is for.
- **All seven build as plain JavaScript,** as the section on TypeScript's role records.

We then built each for Cloudflare Workers by its own documented path, packed each worker without deploying, and ran each once in workerd.

| | Worker, gzipped | Runs in workerd |
|---|---|---|
| SvelteKit | 70 KiB | yes |
| Astro | 118 KiB | yes |
| TanStack Start, Solid | 140 KiB | yes |
| Nuxt | 142 KiB | yes |
| React Router | 163 KiB | yes |
| Solid 2 | 178 KiB, for its small application | yes |
| TanStack Start, React | 212 KiB | yes |
| Next.js, through OpenNext | 890 KiB | only with its caching defaults turned off |

- **Every candidate reaches Workers,** and seven of the eight without a fight.
- **TanStack Start's trouble was Nitro's.** Its Cloudflare path doesn't use Nitro, and there its warnings and its unreleased server engine are gone.
- **Next.js as delivered does not run on Workers through OpenNext.** With Cache Components on, which is its scaffolder's default, the worker hangs on the first request.
- **Cloudflare's own tooling is mid-change,** from wrangler to a new command line tool with a new config file and output format. SvelteKit's and Astro's adapters have moved, and the documentation for most of the others describes steps that no longer work as written. For now the host is the least settled part of the stack.

### Identified and not included

Each of these is a real full stack option that we looked at and left out this round, with the reason. The closest calls come first.

- **[Remix 3](https://remix.run)** ([GitHub](https://github.com/remix-run/remix), [npm](https://www.npmjs.com/package/remix)). A new framework from the React Router team at Shopify, "a cohesive stack built on Web APIs", and no longer React: it has its own interface runtime. 3.0 shipped on October 1, 2026. Left out because it is ten weeks old, its interface runtime has no ecosystem yet, and it has no first-party path to Workers; Cloudflare's guide relies on a third-party plugin. Worth another look in a year.
- **[Vike](https://vike.dev)** ([GitHub](https://github.com/vikejs/vike), [npm](https://www.npmjs.com/package/vike)). A flexible alternative that works with React, Vue or Solid and embeds in any server, with universal rendering as its main road. Left out because it is still before 1.0, has about 163,000 weekly downloads, and plans to move its npm package to a proprietary license with a fee for larger organizations, which would take it out of our slice.
- **Assembling it ourselves**, with Vite, a server like [Hono](https://hono.dev), and an interface library. Hono is excellent on Workers, with 128 million weekly downloads, and its author works at Cloudflare. Left out because Cloudflare's guides for React, Vue and Hono each set up a client-only page beside an API, with no server render, so universal rendering on this road means writing the server entry, the hydration and the handoff of data by hand. [HonoX](https://github.com/honojs/honox), Hono's own full stack layer, calls itself alpha.
- **[Analog](https://analogjs.org)** ([npm](https://www.npmjs.com/package/@analogjs/platform)), the full stack framework for Angular. Left out because it has about 43,000 weekly downloads, Angular requires TypeScript, and it already depends on the release candidate of Nitro 3.
- **[Waku](https://waku.gg)** ([npm](https://www.npmjs.com/package/waku)), "the minimal React framework". Left out because it is at a release candidate with no stable 1.0, and it is built on server components with no mode without them.
- **[Qwik](https://qwik.dev)** ([npm](https://www.npmjs.com/package/@builder.io/qwik)). Left out because version 2 is at a release candidate, version 1 has about 52,000 weekly downloads, and its governance since its sponsor stepped back is unclear.
- **[RedwoodSDK](https://rwsdk.com)** ([npm](https://www.npmjs.com/package/rwsdk)), "a React framework for Cloudflare". Left out because it runs on Cloudflare alone, which is outside our slice, and it is built on server components.
- **[Void](https://github.com/voidzero-dev/void)**, launched in October 2026 by VoidZero, the company behind Vite, which Cloudflare acquired in June 2026. Left out because it deploys to Cloudflare alone and is two months old.
- **[One](https://onestack.dev)**. Left out because its site calls it alpha and its purpose is one codebase for web and native apps, which we don't need.
- **[Fresh](https://usefresh.dev)**, from Deno, on Preact. Left out because it is made for Deno first and renders islands with no client router.
- **[Marko Run](https://markojs.com)**. Left out because it is in beta, has about 3,000 weekly downloads and no adapter for Cloudflare.

### Easily excluded

These came up in the search and are outside what we're choosing, each for a plain reason.

- **Made for documentation and static sites:** Docusaurus, Gatsby, VitePress, Eleventy, Hugo and the other static generators the hosts list. Our own manual runs on one. A social site with accounts isn't what they are for.
- **Server frameworks with no page side:** NestJS, Elysia, Express, Fastify, and Nitro used alone. Each could be the server half of something, and none is a full stack framework.
- **Batteries-included frameworks that need a long-lived server:** AdonisJS, Wasp, Meteor, Sails, and the original RedwoodJS. None targets Workers.
- **Not frameworks:** EmDash is a content management system on Astro; fate is a data client; HTMX and Inertia are ways of building, to be paired with a server; Ripple is an interface library; Vinxi is a toolkit its users have left; Lit's server rendering is an experimental library.
- **Not ready:** Foldkit is at version 0 and tells people to wait for its successor, Effect UI, which isn't released.
- **Dormant or gone:** Blitz, Enhance, Brisa, Nue, Rakkas, and `@lazarv/react-server`, whose repository was archived in September 2026.
- **For another job:** Expo, for mobile apps; Hydrogen, for Shopify stores; rari, which needs a Rust server.

## Evaluated and set aside

A candidate that we took into the evaluation and then decided against is recorded here, with the whole of the reasoning, so that the decision can be checked later and reopened if what it rested on changes. This is different from the list of frameworks identified and not included, which never entered the evaluation.

### Next.js

Next.js was a candidate through the research and the scaffolding, and it was the first we set aside. It stays in the tables above as a measure of the mainstream, since it is the most used framework by a wide margin and every other candidate is compared with the crowd it has.

[nextjs.org](https://nextjs.org) · [GitHub](https://github.com/vercel/next.js) · [npm](https://www.npmjs.com/package/next) · [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) · [vinext](https://github.com/cloudflare/vinext)

What decided it was the build for our host. The rest was already known and weighed against it.

- **As delivered, it doesn't run on Cloudflare Workers.** We built the scaffold for Workers through OpenNext and served it in workerd, and the home page returned a 500, with the runtime reporting that the worker's code "had hung and would never generate a response". The cause is Cache Components, a setting the Next.js scaffolder turns on by default. OpenNext's own build warns that "Cache Components are not fully supported on Cloudflare yet". With that setting off, and Partial Prefetching off with it since one requires the other, the page renders. So the framework's newest model, the one its own tool now starts every project on, is the one its path to our host can't run.
- **Both of its paths to Workers are made by someone else.** OpenNext is a community adapter that converts the output of a Next.js build. vinext is Cloudflare's reimplementation of the Next.js interface on Vite, which doesn't use the Next.js build at all, lacks Cache Components too, and whose own notes say to use it in production with caution. Next.js's documentation lists only its maker's host and one runtime as having verified adapters, and says Cloudflare's is being worked on. For every other candidate, the path to Workers is the framework's own or Cloudflare's own.
- **Universal rendering is off its delivered road.** The scaffolder makes a project on the App Router, built on server components, and no longer offers the older Pages Router, which is the one that renders as the counter challenge defines. Using Next.js our way would mean building on the router its makers have stopped leading with, while its new features arrive only in the other.
- **It is the heaviest of the eight by every measure we took.** Its worker packs to 890 KiB gzipped, against 70 to 212 for the others. It sends about 183 kB of script, gzipped, for one starter page, against 35 to 116. It installs 329 MB, most of it the framework's own package with its dependencies compiled inside.
- **It stands apart from the shared pipeline.** Every other candidate builds on Vite. Next.js builds on its own bundler, so a tool like Tailwind reaches it through a package made for that bundler alone, and nothing learned or configured for it carries to another framework.
- **It is the least settled.** Cache Components is its third model of caching. Its scaffolder offers a file for coding agents that opens "This is NOT the Next.js you know", and its dev server writes that file back if it is removed. By default it also enlists the developer's agent to prepare feedback for its makers.
- **Its users are leaving it in their answers if not yet in their projects.** In State of JS its use rose to 60.4% in 2026 while the share of its users who would choose it again fell to 49.9%, from 68.7% two years before. "Next.js issues" was the second most named trouble with full stack frameworks in 2025, behind only cognitive overload. Most of the published accounts of changing frameworks that we read were accounts of leaving it.
- **One company holds the framework, the bundler and the host it runs best on.** That is the arrangement the section on sovereign frameworks says to stay out of, and it showed in small ways in the scaffold, down to the starter page's links to its maker's templates and deploy pages.

What we give up is the largest crowd in the field: about 95 million weekly downloads, the most answers to any question, and the most that any coding agent has read. The React ecosystem itself stays within reach through React Router and TanStack Start, which do render universally and do reach Workers directly.

In fairness to it, the scaffold was clean. It accepted plain JavaScript without friction, built in under two seconds with no warnings, and its tool explained each question well. The decision is about fit to our rendering, our host and our values, and a team rendering on the server and deploying to its maker's host would weigh all of this differently.

What would reopen the question: an adapter for Workers that Next.js itself verifies, built on the adapter interface it shipped in 2026, with Cache Components working there.

### Solid 2

Solid 2 was a candidate through the research and the scaffolding, as the full stack framework that the Solid library now carries inside itself. We set it aside for being too new and too small, and not for anything wrong in it. Solid as a library stayed in the evaluation another way, inside TanStack Start, which has its own section below.

[solidjs.com](https://www.solidjs.com) · [docs](https://docs.solidjs.com) · [GitHub](https://github.com/solidjs/solid) · [npm](https://www.npmjs.com/package/solid-js)

- **It is one month old.** Solid 2.0 became stable in November 2026. The section on mature frameworks describes this as the first way to miss: the ways a new framework fails are mostly still unknown, and whoever builds on it finds them.
- **It has just been through a generational transformation.** Version 2 retired SolidStart, the separate framework that came before, and changed a great deal of the library's own interface. Its file for coding agents carries a table of some two dozen corrections under the line "Nothing in the left column exists in 2.0". Its site asks readers to check each project in its ecosystem for that project's 2.0 status. Its scaffolder still offers the previous generation in two of its four kinds of project, and writes a setting whose own comment says to remove it once 2.0 is stable.
- **Its full stack side has the smallest crowd of any candidate.** About 4% of respondents to State of JS 2026 had used its framework, and that package has about 285,000 weekly downloads. The library is the best liked in that survey and has been for years, with 91.5% of its users satisfied, and about 14% of respondents have used it. It is the plainest case of loved and not adopted.
- **It is maintained by volunteers and funded by donations,** with its founder employed elsewhere.
- **Its path to our host is its own team's and not the host's.** Solid's documentation gives the setup for Workers, and it worked. Cloudflare's page for Solid still describes the retired framework and marks it beta, and Cloudflare's plugin names only TanStack Start and React Router as officially supported.
- **Its front door is unfinished.** The scaffolder is at version 0.13. Its default template renders in the browser only, and the one template with a server render is a small demonstration application, with users, sessions and a stand-in database to remove before starting. That demo is why its worker refused to start for us until given a session secret, and why its sizes in our tables are for an application and not a page.
- **Its ecosystem is small and separate.** Libraries of components and of sign-in made for React don't work with it.
- **An agent is the wrong kind of fluent in it.** Its code looks like React and follows different rules, and its own guidance says "Pattern-matching from either is the dominant bug source."

In its favor, and there is a good deal. Its model is the best of the candidates technically, with components that run once and nothing re-rendered. It sent the least script of any candidate that uses JSX. Plain JavaScript was a first-class answer at its scaffolder, and it set up the same linter and test runner factor2 uses. Its build was quiet, its errors were clear, and its worker ran in workerd. It has no session system of its own, on purpose, so there is nothing to decline. Its guidance for agents was the most careful of any we read.

What would reopen the question: a year of Solid 2 being stable, TanStack's support for Solid 2 released, and Cloudflare naming Solid as supported.

### Astro

Astro was a candidate through the research and the scaffolding, kept as a stated exception to our test for rendering because it is large and well liked and we wanted to understand it. Having scaffolded it, built it for Workers and run it, we understand it, and it is not a match for factor2. The reasons are in what Astro is, and none of them is a defect.

[astro.build](https://astro.build) · [GitHub](https://github.com/withastro/astro) · [npm](https://www.npmjs.com/package/astro)

- **It renders the other way, and has no mode that renders ours.** In Astro the server produces every page. Its client router fetches the next page's HTML from the server and swaps it in. There is no arrangement in which the browser, already loaded, renders the next page from data, which is the half of universal rendering that serves a person who stays. For a signed-in person moving from post to post, every click would be a worker rendering a page.
- **It says what it is for, and it isn't this.** Its own description is "the web framework for content-driven websites", and its documentation sets it apart from frameworks made for applications like a signed-in dashboard. Two of the four templates at its scaffolder are a blog and a documentation site. Its starter builds to a single HTML file and sends no script at all, which is the right answer for a page that is read and left, and the opposite of an application.
- **Anything that responds needs a second framework inside it.** Astro's own components run on the server only. An interactive part is an island, written in React, Vue, Svelte or Solid and placed in an Astro page. So a site like ours, where most of what a signed-in person touches responds, would be written mostly in another library's components, held in pages of a framework built to avoid them, with state to carry between islands that a single application would simply share.
- **It has a session system of its own, and its adapter fills it from the host.** We don't use a framework's sessions. One cookie identifies the browser, and everything else is rows in our own database. Astro has built-in sessions, and its Cloudflare adapter, unasked, gives them Cloudflare's key-value store, and adds Cloudflare's image service as well, to a project with no page that uses either. A deploy would create both on the account. One line switches each off. The default still shows the adapter's instinct, which is to reach for the host's services, and that is the tie the section on compatible frameworks warns about.
- **Changing the store is not what we mean by portable.** Astro's sessions sit behind an interface with several stores to choose among, so a site could leave Cloudflare's for files on a disk, or for a separate store of its own. That makes a dependency easier to move. We mean something stricter: we do the thing ourselves, on the common base, and depend on no such service anywhere.
- **One company now holds the framework, the bundler beneath it and the host.** Astro's team has worked at Cloudflare since January 2026, and Vite's since June. That is the arrangement the section on sovereign frameworks says to watch for, and the adapter's defaults are a first small sign of what it produces.

In its favor. It is the best liked full stack framework in the surveys, with 95.6% of its users satisfied in 2026, and the second most used. Its scaffold was the simplest of all, three questions and one dependency, and built with no warnings. Its worker was among the smallest. Its documentation is honest about what it is for, which is why this decision was easy to make and fair to make. For a site of articles, it is very likely the right choice.

What would reopen the question: nothing we can foresee, since this is about fit and not readiness. A part of factor2 that is purely content, like public documentation, could be an Astro site of its own beside the application.

### SvelteKit

SvelteKit was a candidate through the research, the scaffolding and the counter, and we set it aside after the counter. Its scaffold was the smallest and quietest of all, and nothing in it was broken. What decided it was a mismatch between how SvelteKit means data to move and two decisions of ours.

[svelte.dev](https://svelte.dev/docs/kit) · [GitHub](https://github.com/sveltejs/kit) · [npm](https://www.npmjs.com/package/@sveltejs/kit)

"A framework for rapidly developing robust, performant web applications using Svelte." We evaluated version 3.5.3, with 3.0 released in October 2026 and 1.0 in December 2022, on Svelte 5.

- **Its data model is the opposite of ours.** In SvelteKit a route's data comes from its `load` function, and `load` runs again each time a person navigates to that route. We want a page to hold a snapshot: the store fetches once, keeps what it has, and asks again only when the person acts, as `start2.md` describes. An agent asked to build the counter the usual SvelteKit way produced a site that asks the server on every arrival at a page with a counter, and judged that a cache in the browser would be fighting the stack. Its starter also fetches a page's data when the pointer rests on a link.
- **Getting our pattern took working against it.** An agent asked for the simplest sound version reached the same small store as in every other candidate, a load that fetches once and an add that takes the server's answer. Around it SvelteKit needed more than any other: the server's read moved from the page to the root layout, a helper stops the framework running it again on navigation, and that one file lists every route that shows a counter, away from the pages themselves. The agent's own account was that a SvelteKit team would recognize the pieces and call the whole working against the framework's grain. In the same pass the framework cold3 runs on let us ignore its data layer entirely, with nothing switched off.
- **Reactive state can't live in a plain JavaScript file.** Svelte's `$state` is syntax for its compiler, which reads only `.svelte` and `.svelte.js` files. So a store is a Svelte file. We keep as much of the application as we can in icarus, plain JavaScript that every bundle imports, and a store that has to be written in the framework's own dialect sits on the wrong side of that line.
- **Its path to our host runs through the tool we've decided not to use yet.** Its Cloudflare adapter writes the new output format, which wrangler can't deploy, so choosing SvelteKit would reopen our decision to stay on wrangler until June 2027, for this one framework.
- **It has changed generations recently and may again.** Svelte 5 replaced how a component declares reactive state in 2024, the scaffold still carries a setting that forces the new way, and much of what is written about Svelte is the old one. Remote functions and asynchronous components, which the team calls its top priority, are experimental behind flags, so its way of fetching data may be about to gain a second generation.

Its ecosystem was not a reason. Ports of the popular component libraries exist for Svelte at about the size of Vue's, and on that measure the two stand together.

In its favor, and there is a good deal. It installed 47 packages where the next smallest real tree had three times that, sent the least script of any candidate that renders universally, and built with no warnings. Plain JavaScript was an answer at its scaffolder, and its documentation shows both languages. Svelte's compiler warned us, twice, about a real thing: that we were reading the server's value only once. Its usual way of writing a button's action is a form that works with script off, which no other candidate's draft did. Its state reads as plain variables, with less to remember than any of the others. In the surveys 89.1% of its users would choose it again. A team that wants each page to ask the server, and likes forms that work without script, would count the first reason above as a point for it.

What would reopen the question: a supported way to have a route's server data fetched once for a tab and kept, without a list of routes kept apart from them; or a change in how we want pages to hold data. The second look should also check what we couldn't: each finding from the counter is one agent's attempt, and someone who knows SvelteKit well may know a cleaner way than ours.

### React Router

React Router was a candidate through the research, the scaffolding, the counter and the named counters, in two scaffolds: `reactrouter`, with no store library, and `zustand`, with one. It was the other React framework, and we set it aside in favor of TanStack Start when both had been through the same passes. Nothing in it failed. Every check passed in both scaffolds.

[reactrouter.com](https://reactrouter.com) · [GitHub](https://github.com/remix-run/react-router) · [npm](https://www.npmjs.com/package/react-router) · [npm, framework package](https://www.npmjs.com/package/@react-router/dev)

"A multi-strategy router for React. You can use it maximally as a React framework or as minimally as you want." In framework mode it is what Remix became: Remix 1 and 2 were merged into React Router 7 in November 2024. Version 8.5.4, with 8.0 released in June 2026. Server render with client navigation, through loaders and actions, is its default, and server components are marked unstable, so universal rendering is its main road. It is a Vite plugin with its own router, and the server is ours to choose. On Workers it uses Cloudflare's Vite plugin, with a template and guide that Cloudflare maintains. The Remix team at Shopify maintains it, under open governance since June 2025.

- **A page that shows server data takes more to hold in mind.** The section on the stores side by side counts it: a loader for the server, a second loader for the browser that exists to cancel the first, an effect in each component that asks for the same data again, and nothing that checks the halves agree. A page that forgets the second loader waits on every navigation with no error, and a page whose loader misses a name renders dots in its HTML with no error. Under TanStack Start the same page is one line. This repeats on every page a site has, and it weighed most.
- **It has no documented place for state of our own to cross from server to browser.** The count rides in each route's loader data, and the root component gathers every route's answers to start the store. It works, and it is our arrangement and not the framework's.
- **A store library didn't change either of those.** Zustand gave `zustand` a tidy store, and the two loaders and the effect stayed.
- **Its stewards are building something else.** The section on size and momentum has the record: the team at Shopify that maintains React Router released Remix 3, which is not React; one engineer made most of a quarter's commits to React Router; and Shopify's own package for it sat a major version behind for months with no maintainer's reply. React Router is maintained, with a next major version on the calendar, and it is no longer where its team's effort goes.
- **Its share of React is falling,** from nearly half of React's installs to under a third in eighteen months, and its framework mode is in under 2% of them.

In its favor. It has the longest history of anything here, the most contributors, and a small backlog of issues. React's own documentation recommends it second, after Next.js. Its documentation ships inside its package at the installed version. A plain endpoint called with `fetch` is its ordinary way to talk to a server, where TanStack Start's is a server function at a generated address. A member of its steering committee works at Cloudflare, and Cloudflare's tools support it fully. Its scaffold was clean and quiet.

What would reopen the question: TanStack Start is the bet the section on mature frameworks describes, and React Router is where we'd go if the bet failed. The move would be small on our side, since the general store we wrote runs under React Router unchanged, as `reactrouter` shows.

### TanStack Start, with Solid

TanStack Start with Solid was a candidate through the scaffolding and the counter's three passes, as `tanstacksolid`. Its code was the best we saw. We set it aside for what surrounds the code.

[tanstack.com/start](https://tanstack.com/start) · [GitHub](https://github.com/TanStack/router) · [npm](https://www.npmjs.com/package/@tanstack/solid-start) · [Solid](https://www.solidjs.com)

The same framework as the one we chose, with Solid in place of React as the interface library, and for our purposes a separate candidate, evaluated on its own. TanStack's scaffolder asks which of the two as its first question, and everything else about the project is the same: the router, the server functions, the build, and the path to Workers.

Solid looks like React on the page, since it uses JSX, and works differently underneath. A component runs once, and each reactive value updates only the parts of the page that read it, so there is no re-rendering to manage. In the scaffolds that showed as script: the same starter page sent 52 kB gzipped with Solid and 112 kB with React, and the worker packed to 140 KiB against 212.

- **Its ecosystem is the thinnest of any candidate.** Modules made for React don't run in Solid, however alike the two look on the page, since a React component needs React's runtime. So each need is met by a port or by plain JavaScript. On npm in December 2026 Solid's icon set had 335,000 weekly downloads to React's 152 million and Vue's 1.7 million, its table adapter 89,000, and its wallet wrapper 509.
- **It is the previous generation of its library.** TanStack Start installs Solid 1.9, and Solid 2 has been current since November 2026, with TanStack's support for it still a release candidate. Choosing it means a generational move inside our first year.
- **Its common mistake is silent.** A Solid component runs once, so a value read in the wrong place renders correctly the first time and never updates, with no error. Vue's careless mistake costs extra rendering and the page stays right. Solid's own guidance names an agent's React habits as the main source of bugs. Our agents made no such mistake in three passes, each having been reminded, on a counter.
- **It is a small part of a large project,** about a hundredth of TanStack Start's installs, and one of our agents met a fault in the Solid adapter that the React one doesn't have.

In its favor. A Solid signal is reactive state that lives in a plain JavaScript file, so its store needed no subscription written by hand and no library, and was the cleanest of the counter's third pass. It sent less than half the script of its React twin. Nothing in it re-renders. It is the same framework as the one we chose, so what we learn there carries.

What would reopen the question: TanStack's support for Solid 2 released, and a year of Solid 2 with its ecosystem moved across.

### Zustand and TanStack Query

These are store libraries and not frameworks. Each was the store in one scaffold, `zustand` and `tanstackquery`, through every pass, and each worked. We go forward on TanStack Start with a store of our own and with neither, and either can be added later, a file at a time.

[Zustand](https://zustand.docs.pmnd.rs) · [npm](https://www.npmjs.com/package/zustand) · [TanStack Query](https://tanstack.com/query) · [npm](https://www.npmjs.com/package/@tanstack/react-query)

- **Each stands where about twenty-five lines of ours stand.** The general store in `tanstack` holds values, tells components when one changes, and fetches only what is missing. Zustand does the first two, and TanStack Query all three. Neither changed the shape of the code that is about our data.
- **Zustand's part is small and its fit is good.** It is a general store that holds anything, with state and actions together, as Pinia is. It is about a kilobyte, nearly finished software, and installed alongside React a third of the time. It gives selectors already written and tested. One thing to know: while the server renders and the browser takes over, it shows a store's first state, so the server's answers have to be in that first state and not applied after.
- **TanStack Query is made for data that goes stale, and ours doesn't.** It keeps a cache by key and decides when to fetch again. We switch that off for the whole application, and then it does its bookkeeping by name for nothing, which is real. It has no idea of one answer feeding several entries, so a snapshot is spread across keys by a function of ours, and reading an entry nothing fetches takes a special token. It moves the code from ours toward calls into its API.
- **Popularity points the other way for Query.** Three quarters of TanStack Start's public projects have it, so going without is the minority road on that framework, one project in four.

What would bring either in: for Zustand, wanting its selectors or its devtools once a store holds many values, in place of our general store. For TanStack Query, a module we need that requires it, as the React hooks for wallets do, or data that really should be fetched again.

## Looking ahead

The evaluation continues in factor2 itself, with only the two that go forward. We put a Nuxt site and a TanStack Start site on top of icarus, as two workspaces, deploy each to a subdomain of cold3.cc, and build real functionality in both for a sprint. We won't keep two forever. For that sprint they show us, on real work, where each is easy and where it is hard, and the remaining challenges become ordinary tasks: a deploy, components, sharing cards and the OAuth proof flow.

Having two also tests our factoring. Anything we find ourselves writing in both sites is logic that hasn't been factored down, and the place for it is icarus, which both import. A site's own layer should be thin enough that writing it twice is cheap.

These are what the two sites will meet early.

### How much of the store can live in icarus

In `tanstack` the store's core is plain JavaScript, and one small function is all that touches React. The function that applies an answer, and the logic of loading, listing and adding, came out the same in every scaffold. So the first question for two sites is whether one definition of a store in icarus can serve both, with a thin binding for each framework: Pinia on one side and React's hook for outside stores on the other. We don't know the answer, and two sites are how to find it.

### The language line in the TanStack Start site

Its scaffold is TypeScript, and factor2 is JavaScript. The copy of it under `_js` in the scratch folder builds as plain JavaScript, with one generated TypeScript file that the framework writes back. The section on TypeScript's role gives our working answer, that a framework's thin layer may be written in the framework's language while icarus stays JavaScript. A real site tests it.

### What is still open in the store's pattern

The scaffolding notes list what every agent named: a read that fails is never tried again, answers are applied in the order they arrive, and nothing checks that the server waited for what a page shows. Real functionality will need a decision on each.

### The first deploys

Both scaffolds are on wrangler, with Cloudflare's plugin for Vite pinned at version 1 under TanStack Start, as the section on Cloudflare's tooling explains. Nothing has been deployed from factor2. It shares cold3's account, so a deploy from here changes what is live there, and the developer makes each one.

### Secrets and the bundle

Two items in `start2.md` have waited for a site and now have one coming: the wrapper rides whole into every bundle, so a page carries the encrypted secret keys, and the portability check so far loads only icarus and not a site's own bundle. cold3's `xray.md` maps where secrets travel through a site's build for Cloudflare, and is the thing to read when the first site exists.

### What to take from the scratch folder

Its `nuxt` and `tanstack` folders hold a working setup for Workers and the store's pattern, and its tag `concluded` marks them as they stood when the evaluation ended. The other scaffolds stay there too, each as the record of a candidate we set aside.

### A fault to remember in cold3

The scaffolding notes tell how the counter showed a fault in the pattern cold3's stores use: a page that shows the same data in two components, fetched cold, renders the second without it. cold3 is at rest and keeps the fault. factor2's stores remember the promise of a read where cold3's keep a flag, and wait in the page where cold3 waits in a component.
