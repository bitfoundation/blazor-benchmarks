using Bit.BlazorUI;
using Bit.BlazorUI.Benchmark.Client;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

var builder = WebAssemblyHostBuilder.CreateDefault(args);

builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");

builder.Services.AddBitBlazorUIServices(trySingleton: true);

await builder.Build().RunAsync();
