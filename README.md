# @atomsell/n8n-nodes-atomsell

This is an n8n community node. It lets you use AtomSell in your n8n workflows.

[AtomSell](https://atomsell.ai/?utm_source=github&utm_medium=readme&utm_content=intro) runs LinkedIn outreach for sales teams: it searches for people and companies, reads profiles and posts, sends connection requests and messages, and tells you when a lead replies.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

- [Installation](#installation)
- [Operations](#operations)
- [Credentials](#credentials)
- [Usage](#usage)
- [Example](#example)
- [Resources](#resources)
- [Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Operations

### AtomSell

Every operation acts as one of the LinkedIn profiles connected to your AtomSell account.

| Resource                    | Operations                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| LinkedIn Chat               | Get, Get Many                                                                                   |
| LinkedIn Company            | Get, Search                                                                                     |
| LinkedIn Connection         | Get Many                                                                                        |
| LinkedIn Connection Request | Accept, Decline, Get Many, Send, Withdraw                                                       |
| LinkedIn InMail Balance     | Get                                                                                             |
| LinkedIn Message            | Get Attachment, Get Many, Send                                                                  |
| LinkedIn Person             | Get, Get Many Comments, Get Many Reactions, Search                                              |
| LinkedIn Post               | Add Comment, Add Reaction, Create, Get, Get Many, Get Many Comments, Get Many Reactions, Search |
| LinkedIn Search Parameter   | Get Many                                                                                        |

### AtomSell Trigger

Starts a workflow when AtomSell reports an event:

- **Message Received**: a lead sent a message. Messages from people who are not saved as leads do not start the workflow. The event carries the chat ID and the profile ID, so LinkedIn Message → Send can reply in the same chat.

## Credentials

1. Sign up at [atomsell.ai](https://atomsell.ai/?utm_source=github&utm_medium=readme&utm_content=signup) and connect a LinkedIn profile in the dashboard.
2. Open the [API keys page](https://app.atomsell.ai/api-keys?utm_source=github&utm_medium=readme&utm_content=api_keys) and create a key.
3. In n8n, create an **AtomSell API** credential and paste the key into **API Key**.

Keep **Base URL** at its default unless you were given another address for your AtomSell instance.

## Usage

- **Profile**: pick the connected LinkedIn profile from the list, or pass its ID with an expression. A profile that is not connected is marked in the list.
- **Person and Company**: these fields take a LinkedIn URL, the public ID from the URL, or an ID that a search returned.
- **Search filters**: choose values from the list, which looks them up on LinkedIn as you type. Classic and Sales Navigator use different IDs, so choose the product first. The LinkedIn Search Parameter resource returns the same IDs for use in expressions.
- **Waiting**: the node waits when the profile is busy and then continues by itself, so AtomSell steps can follow one another without Wait nodes, and a step can take a while. The wait is limited to 30 minutes per request; change it under **Options → Max Wait for a Busy Profile (Minutes)**, or set it to 0 to never wait.
- **Simplify**: person and company operations return a short version by default. Turn **Simplify** off for the full data.
- **Trigger**: AtomSell delivers events only to a public URL, so the trigger needs an n8n instance that is reachable from the internet. An account can have up to 10 webhooks; each active trigger uses one.

## Example

Find people and invite them to connect:

1. **Manual Trigger**.
2. **AtomSell**: Resource _LinkedIn Person_, Operation _Search_. Choose your profile, set _Keywords_ to `head of sales` and _Limit_ to 10.
3. **AtomSell**: Resource _LinkedIn Connection Request_, Operation _Send_. Choose the same profile and set _Person_ to `{{ $json.url }}`.

Reply when a lead writes back:

1. **AtomSell Trigger**: _Trigger On_ set to _Message Received_.
2. **AtomSell**: Resource _LinkedIn Message_, Operation _Send_. Set _Profile_ to `{{ $json.data.profile.id }}` by ID, _Send To_ to _Chat_, _Chat ID_ to `{{ $json.data.chatId }}`, and write the _Text_.

## Resources

- [AtomSell documentation](https://docs.atomsell.ai/?utm_source=github&utm_medium=readme&utm_content=docs)
- [AtomSell](https://atomsell.ai/?utm_source=github&utm_medium=readme&utm_content=resources)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## Version history

See [CHANGELOG.md](CHANGELOG.md).
