
---

# Blazor UI Libraries: A Comparative Analysis

With numerous Blazor UI libraries available, developers often struggle to choose the right one.

One crucial factor in this decision is file size. A smaller file size not only reduces the initial download time but also speeds up the initialization process every time the app starts.

This is particularly important for low- and mid-end mobile devices, where limited CPU power and bandwidth can significantly impact performance.

The table below provides an overview of the file sizes of various popular Blazor UI libraries:

| Library                                                                       | Version | File Size | Diff     |
|-------------------------------------------------------------------------------|---------|-----------|----------|
| **Blazor only** + [Bit.Minifier](https://www.nuget.org/packages/Bit.Minifier) | 11.0.1  | 1.6 MB    | -0.1 MB  |
| **Blazor only**                                                               | 11.0.1  | 1.7 MB    | N/A      |
| [**bit BlazorUI**](https://blazorui.bitplatform.dev/) ¹                       | 11.1.0  | 1.9 MB    | +0.2 MB  |
| [**LumexUI**](https://lumexui.org/)                                           | 2.4.0   | 2.2 MB    | +0.5 MB  |
| [**Microsoft FluentUI**](https://fluentui-blazor.net/)                        | 5.1.0   | 2.3 MB    | +0.5 MB  |
| [**MudBlazor**](https://mudblazor.com/)                                       | 9.16.0  | 2.3 MB    | +0.6 MB  |
| [**MatBlazor**](https://matblazor.com/)                                       | 2.10.0  | 2.3 MB    | +0.6 MB  |
| [**SimpleUI**](https://github.com/Sysinfocus/simple-ui)                       | 0.0.3.5 | 2.4 MB    | +0.6 MB  |
| [**Radzen**](https://blazor.radzen.com/)                                      | 13.8.1  | 3.6 MB    | +1.9 MB  |
| [**Blazorise**](https://blazorise.com/)                                       | 2.4.5   | 3.7 MB    | +1.9 MB  |
| [**Ant Design**](https://antblazor.com/) ²                                    | 1.6.2   | 4.0 MB    | +2.3 MB  |
| [**Syncfusion**](https://syncfusion.com/blazor-components/)                   | 36.1.28 | 5.4 MB    | +3.7 MB  |
| [**Telerik**](https://telerik.com/blazor-ui/)                                 | 16.1.0  | 9.6 MB    | +7.9 MB  |
| [**DevExpress**](https://devexpress.com/blazor/)                              | 26.2.3  | 12.3 MB   | +10.6 MB |

The comparison above is based on the WASM, JS, and CSS files required to utilize **5 components** from each of the mentioned libraries.

Each sample is published in Release with .NET 11 and opened in Chrome with the cache off, and its size is what Chrome downloads, compressed, as the Network tab of its DevTools shows it.
The [Measure](.github/workflows/measure.yml) workflow does this for every sample on each pull request, checks that the page responds to a click, and lists every file each sample downloads in its run summary. It measures https://bitplatform.dev the same way. Measured in December 2026.

¹ The bit BlazorUI sample turns on what bit offers for size: it publishes only the CSS and JS of the components it uses, loads its scripts when a component first needs them, and runs [Bit.Minifier](https://www.nuget.org/packages/Bit.Minifier), which also shrinks the .NET assemblies the app downloads. The **Blazor only** + Bit.Minifier row shows what Bit.Minifier does alone: next to it, bit BlazorUI adds 0.3 MB.

² Ant Design 1.6.2 is built for .NET 10, and its `Input` throws a `TypeLoadException` on .NET 11. Its size counts everything it downloads.

---

If a page with 5 components takes up 1.9MB, it doesn't mean a fully built website will scale linearly to 5MB!
For instance, the https://bitplatform.dev website, which includes over 40 pages, numerous components, and both dark and light themes,
downloads 3.0MB on a first visit, its service worker's downloads included. While the runtime and libraries contribute to the initial download size, adding more pages to the project doesn’t significantly increase the overall web app size.

---

# Blazor Server  
Hey! Size doesn’t matter—I’ll just switch to Blazor Server!  

1. Even in this case, JS and CSS files still need to be downloaded.  
2. Blazor Server isn't highly scalable. Why? Because when a page contains multiple lists, data grids, and dropdowns (depending on complexity), each with, say, 50 items, all these elements—along with the DOM state and other objects—remain in the server's memory. From experience, memory leaks are common in projects where some of this memory isn’t properly released when user leaves the site.  
3. If a site has large asset files, Blazor Hybrid version of the app (on Android, iOS, Windows, and macOS) will also experience slower startup times. This is because all assets must be loaded from disk into memory, and the CPU needs to process them before execution.
4. Most Blazor Server projects are developed without an HTTP or gRPC layer and often rely on numerous NuGet packages since DLL file sizes don’t impact download size (Except their CSS/JS parts). This approach makes development easier at first, but when you later need to build a mobile app or a public-facing website with Blazor, you’ll have to drastically change your development approach. On the other hand, if you focus on building lightweight Blazor WebAssembly apps from the start, your approach remains adaptable across all scenarios—including enterprise applications, offline web apps, and public websites etc.
5. Blazor Server offers a better developer experience, but with a well-structured projects like [bit Boilerplate](https://bitplatform.dev/templates), you can develop in Blazor Server while seamlessly supporting multiple outputs, including Blazor WebAssembly and Blazor Hybrid (Android, iOS, Windows, macOS).
