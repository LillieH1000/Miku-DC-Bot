import { ActionRowBuilder, bold, ButtonBuilder, ButtonStyle, Client, ContainerBuilder, Events, MediaGalleryBuilder, MediaGalleryItemBuilder, MessageFlags, SectionBuilder, SeparatorBuilder, TextDisplayBuilder, ThumbnailBuilder } from "discord.js"

interface resData {
    status: {
        url: string
        text: string
        author: {
            name: string
            screen_name: string
            avatar_url: string
        }
        media?: {
            all?: [{
                url: string
            }]
        }
    }
}

function invoke(client: Client) {
    client.on(Events.MessageCreate, async message => {
        if (message.author.bot || !message.content) return

        const messageContent: string = message.content.replace(/(\r|\n|\r\n|<|>)/gm, " ")
    
        for (const word of messageContent.split(" ")) {
            const rx: RegExp = /^(.*?)(?:fxbsky|bsky)\.app\/profile\/([^\/\s?#]+)?\/post\/([^\/\s?#]+)?/m
            if (!word.match(rx)) continue

            const res: Response = await fetch(`https://api.fxbsky.app/2/status/${word.match(rx)?.[2]}/${word.match(rx)?.[3]}`)
            if (!res.ok) continue
            const data: resData = await res.json()
            
            const container: ContainerBuilder = new ContainerBuilder()
                .setAccentColor(+process.env.DISCORD_ACCENT!)

            const section: SectionBuilder = new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent(bold(`${data.status.author.name} (${data.status.author.screen_name})`)),
                )
                .setThumbnailAccessory(
                    new ThumbnailBuilder()
                        .setURL(data.status.author.avatar_url)
                )

            if (data.status.text !== "") {
                section.addTextDisplayComponents(
                    new TextDisplayBuilder()
                        .setContent(data.status.text),
                )
            }

            container.addSectionComponents(section).addSeparatorComponents(
                new SeparatorBuilder()
            )

            if (data.status.media && data.status.media.all && data.status.media.all.length > 0) {
                const gallery: MediaGalleryBuilder = new MediaGalleryBuilder()

                data.status.media.all.forEach(media => {
                    gallery.addItems(new MediaGalleryItemBuilder().setURL(media.url))
                })

                container.addMediaGalleryComponents(gallery).addSeparatorComponents(
                    new SeparatorBuilder()
                )
            }

            container.addActionRowComponents(new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    new ButtonBuilder()
                        .setLabel("Open Post")
                        .setStyle(ButtonStyle.Link)
                        .setURL(data.status.url)
                ))

            await message.suppressEmbeds(true)
            await message.reply({ components: [container], flags: MessageFlags.IsComponentsV2 })
        }
    })
}

export { invoke }