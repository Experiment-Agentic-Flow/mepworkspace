# LiveCount Message APIs

The LiveCount Message libraries implement a set of APIs for real-time two-way communication between LiveCount and a host application (such as Accubid Anywhere).

There are 3 protocols available:

- WebView _(recommended)_
- SignalR _(deprecated)_
- iframe _(internal testing only)_

The Message APIs are not used when accessing LiveCount standalone (i.e. end user opening `livecount.trimble.com` in their browser).

## Messages

Host applications must be listening to messages before initializing the LiveCount window. Host applications can send the first message (`setJobActive`) after receiving `connectionReady` from LiveCount.

Host applications must silently ignore unknown messages to allow for future implementations. New actions and new parameters for existing actions are not considered breaking changes.

See [SentLiveCountMessage](./data-access/src/lib/+state/models/livecount-messages.ts#4) and [ReceivedLiveCountMessage](./data-access/src/lib/+state/models/livecount-messages.ts#48) for all supported message action names and parameters.

## Protocols

### WebView

**Key points:**

- **This is the recommended protocol.**
- **Enabled by navigating to `/embed/login?access_token={access_token}`.**
- **Requires LiveCount to be embedded in a [WebView2](https://learn.microsoft.com/en-us/microsoft-edge/webview2) control.**

The LiveCount implementation makes use of the [JavaScript WebView2 API](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/javascript/webview).

Payloads are structured like this:

```ts
{
  api: 'livecount-message';
  message: SentLiveCountMessage | ReceivedLiveCountMessage;
}
```

Unlike the SignalR protocol, there's an additional `api` parameter that currently only accepts the string value `'livecount-message'`. This is intended to filter messages for future use cases. Host applications are expected to verify the value of this parameter before processing messages sent from LiveCount.

#### Example of C# host implementation of with WinForms

Receive messages from LiveCount:

```cs
private async Task InitializeWebView2()
{
  await livecountWebView.EnsureCoreWebView2Async(null);
  livecountWebView.CoreWebView2.WebMessageReceived += OnCoreWebView2OnWebMessageReceived;

  livecountWebView.Source = new Uri("https://livecount.trimble.com/embed/login?access_token="+accessToken);
}

private void OnCoreWebView2OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
{
  var webMessageJsonString = e.WebMessageAsJson;
  var webMessageJsonObj = JsonSerializer.Deserialize<JsonObject>(webMessageJsonString);
  if (webMessageJsonObj["api"]?.ToString() == "livecount-message")
  {
    var message = webMessageJsonObj["message"];;
    // process message here...
  }
}
```

Send messages to LiveCount:

```cs
livecountWebView.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new
{
    api = "livecount-message",
    message = new
    {
        action = "setJobActive",
        actionParams = new
        {
            id = "example-job-id",
        }
    }
}));
```

### SignalR

**Key points:**

- **This protocol is deprecated.** Implementers of host applications are expected to make efforts to migrate to the WebView protocol.
- **Enabled by navigating to `/home/login2?accesstoken={access_token}`.**
- **Requires persistent SignalR connection to LiveCont Message service (`livecount.trimble.com/notifications`).**

This protocol requires a persistent connection from both the host application and the LiveCount window to the LC Message service (Azure SignalR). Migration to the WebView protocol is encouraged so that communication can be entirely client-side (avoids disconnects and missed messages).

### iframe

**Key points:**

- **This protocol is for internal testing only.**
- **Enabled by navigating to `/embed/login?access_token={access_token}`.**
- **Requires LiveCount to be embedded in an [iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe).**

This protocol is currently [used in LiveCount Studio](../../../apps/livecount-studio/src/utils/livecount-message.iframe.api.ts) to test the client-side alternative to SignalR and the `/embed` route.
